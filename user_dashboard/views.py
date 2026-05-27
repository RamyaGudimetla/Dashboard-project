from rest_framework.decorators import APIView, api_view
from rest_framework.response import Response
from .models import DataSet, DataRecord
from rest_framework import status
from django.db.models import Count, Sum, Avg, Q, Max, Min
from django.http import HttpResponse, JsonResponse
import pandas as pd
from .serializers import DataSetSerializer,DataRecordSerializer
from.services.data_processor import clean_dataframe,validate_columns,get_chart_aggregation,get_dashboard_data
import json
from django.contrib.auth.models import User
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from datetime import datetime, time, timedelta
from django.views.decorators.csrf import csrf_exempt
import os

@api_view(['GET'])
def get_records(request):
    records = DataRecord.objects.all()
    data = list(records.values())
    return Response(data)

 
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import DataSet, DataRecord

import pandas as pd
import os
import time   # ✅ FIXED (missing import)


@api_view(["POST"])
def upload_file(request):

    try:
        file = request.FILES.get("file")

        # ================= FILE VALIDATION =================
        if not file:
            return Response({"error": "No file uploaded"}, status=400)

        if not (file.name.endswith(".xlsx") or file.name.endswith(".csv")):
            return Response(
                {"error": "Only CSV and Excel files allowed"},
                status=400
            )

        # ================= DUPLICATE CHECK ✅ =================
        if DataSet.objects.filter(name=file.name).exists():
            return Response(
                {"error": "Duplicate dataset not allowed"},
                status=400
            )

        # ✅ KEEP ORIGINAL NAME (NO RENAME)
        print("Saving dataset as:", file.name)

        # ================= SAVE DATASET =================
        dataset = DataSet.objects.create(
            name=file.name,   # ✅ ORIGINAL NAME
            file=file
        )

        # ================= READ FILE =================
        try:
            if file.name.endswith(".xlsx"):
                df = pd.read_excel(dataset.file.path)
            else:
                df = pd.read_csv(dataset.file.path)
        except Exception as e:
            dataset.delete()
            return Response(
                {"error": f"File reading failed: {str(e)}"},
                status=400
            )

        print("Original Rows:", len(df))

        # ================= REQUIRED COLUMNS =================
        required_columns = ["EmailID", "User", "Status", "Retries"]

        for col in required_columns:
            if col not in df.columns:
                dataset.delete()
                return Response(
                    {"error": f"{col} column missing"},
                    status=400
                )

        # ================= DATA CLEANING =================
        df.dropna(how="all", inplace=True)
        df.dropna(subset=required_columns, inplace=True)

        df = df[
            (df["EmailID"].astype(str).str.strip() != "") &
            (df["User"].astype(str).str.strip() != "") &
            (df["Status"].astype(str).str.strip() != "") &
            (df["Retries"].astype(str).str.strip() != "")
        ]

        print("Clean Rows:", len(df))

        # ================= INSERT DATA =================
        success_count = 0
        failed_count = 0

        for _, row in df.iterrows():
            try:
                DataRecord.objects.create(
                    dataset=dataset,
                    email_id=int(row["EmailID"]),
                    user=str(row["User"]).strip(),
                    status=str(row["Status"]).strip().lower(),
                    retries=int(row["Retries"])
                )
                success_count += 1
            except Exception as e:
                print("Skipped Row:", e)
                failed_count += 1

        total = DataRecord.objects.filter(dataset=dataset).count()

        # ================= FINAL RESPONSE =================
        return Response({
            "message": "Upload successful",
            "dataset_id": dataset.id,
            "dataset_name": dataset.name,
            "total_records": total,
            "successful_rows": success_count,
            "skipped_rows": failed_count
        })

    except Exception as e:
        print("SERVER ERROR:", str(e))
        return Response(
            {"error": f"Server error: {str(e)}"},
            status=500
        )


@api_view(['GET'])
def get_datasets(request):
    datasets = DataSet.objects.all().order_by('-uploaded_at')
    serializer=DataSetSerializer(datasets,many=True)
    return Response(serializer.data)

@api_view(['GET'])
def get_dataset_details(request, id):
    try:
        dataset = DataSet.objects.get(id=id)
        total_records = DataRecord.objects.filter(dataset=dataset).count()
        
        # Get summary statistics
        status_counts = DataRecord.objects.filter(dataset=dataset).values('status').annotate(count=Count('status'))
        user_counts = DataRecord.objects.filter(dataset=dataset).values('user').annotate(count=Count('user'))
        avg_retries = DataRecord.objects.filter(dataset=dataset).aggregate(avg=Avg('retries'))['avg'] or 0
        
        serializer=DataSetSerializer(dataset)
        return Response({
            "dataset": serializer.data,
            "total_records": total_records,
            "status_breakdown": list(status_counts),
            "user_breakdown": list(user_counts),
            "avg_retries": round(avg_retries, 2),
            "last_updated": dataset.uploaded_at.isoformat()
        })
    except DataSet.DoesNotExist:
        return Response({"error": "Dataset not found"}, status=404)

@api_view(['GET'])
def get_filtered_data(request, id):
    records = DataRecord.objects.filter(dataset_id=id)
    status= request.GET.get("status")
    user=request.GET.get("user")
    retries=request.GET.get("retries")
    email_id=request.GET.get('email_id')
    if email_id:
        records=records.filter(email_id=email_id)
    if status:
        records=records.filter(status__iexact=status)
    if user:
        records=records.filter(user__iexact=user)
    if retries:
        records=records.filter(retries=retries)
    serializer=DataRecordSerializer(records,many=True)

    if request.GET.get("all")=="true":
        serializer= DataRecordSerializer(records,many=True)

    return Response({
        "total_records": records.count(),
        "records": serializer.data
    })

@api_view(["GET"])
def get_chart_data(request, id):
    x = request.GET.get("x")
    y = request.GET.get("y")
 
    records = DataRecord.objects.filter(dataset_id=id)
    filter_column=request.GET.get("filter_column")
    filter_value=request.GET.get("filter_value")
    if filter_column and filter_value:
        filter_kwargs={filter_column:filter_value}
        records=records.filter(**filter_kwargs)
    
    if x == "status":
        if y == "count":
            data = records.values("status").annotate(value=Count("status")).order_by("status")
            return Response({
                "labels": [d["status"] for d in data],
                "values": [d["value"] for d in data]
            })
        elif y == "sum":
            data = records.values("status").annotate(value=Sum("retries")).order_by("status")
            return Response({
                "labels": [d["status"] for d in data],
                "values": [d["value"] for d in data]
            })
        elif y == "average":
            data = records.values("status").annotate(value=Avg("retries")).order_by("status")
            return Response({
                "labels": [d["status"] for d in data],
                "values": [round(d["value"], 2) for d in data]
            })
 
    elif x == "user":
        if y == "count":
            data = records.values("user").annotate(value=Count("user")).order_by("user")
            return Response({
                "labels": [d["user"] for d in data],
                "values": [d["value"] for d in data]
            })
        elif y == "sum":
            data = records.values("user").annotate(value=Sum("retries")).order_by("user")
            return Response({
                "labels": [d["user"] for d in data],
                "values": [d["value"] for d in data]
            })
        elif y == "average":
            data = records.values("user").annotate(value=Avg("retries")).order_by("user")
            return Response({
                "labels": [d["user"] for d in data],
                "values": [round(d["value"], 2) for d in data]
            })
 
    elif x == "retries":
        if y == "count":
            data = records.values("retries").annotate(value=Count("retries")).order_by("retries")
            return Response({
                "labels": [str(d["retries"]) for d in data],
                "values": [d["value"] for d in data]
            })
        elif y == "sum":
            data = records.values("retries").annotate(value=Sum("retries")).order_by("retries")
            return Response({
                "labels": [str(d["retries"]) for d in data],
                "values": [d["value"] for d in data]
            })
        elif y == "average":
            data = records.values("retries").annotate(value=Avg("retries")).order_by("retries")
            return Response({
                "labels": [str(d["retries"]) for d in data],
                "values": [round(d["value"], 2) for d in data]
            })
 
    return Response({
        "error": "Invalid chart request"
    }, status=400)

@api_view(['GET'])
def get_dashboard(request, id):
    records = DataRecord.objects.filter(dataset_id=id)
    data = get_dashboard_data(records)
    return Response({"total_records": records.count(), "dashboard_data": data})

@api_view(["GET"])
def search_records(request, dataset_id):
    columns = request.GET.getlist("column")
    values = request.GET.getlist("value")
 
    if not columns or not values or len(columns) != len(values):
        return Response(
            {"error": "column and value are required"},
            status=400
        )

    records = DataRecord.objects.filter(dataset_id=dataset_id)
    for column, value in zip(columns, values):
        if column in ["user", "status"]:
            records = records.filter(**{f"{column}__iexact": value})
        elif column in ["email_id", "retries"]:
            records = records.filter(**{column: value})
        else:
            return Response(
                {"error": f"Invalid column: {column}"},
                status=400
            )

    data = list(records.values(
        "email_id", "user", "status", "retries"
    ))

    return Response(data)

@api_view(["DELETE"])
def delete_dataset(request, id):
    try:
        dataset = DataSet.objects.get(id=id)
        dataset.delete()
        return Response({"message": "Dataset deleted successfully"})
    except DataSet.DoesNotExist:
        return Response({"error": "Dataset not found"}, status=404)

# NEW PROFESSIONAL ENDPOINTS

@api_view(['GET'])
def export_dataset(request, id):
    """Export dataset as CSV or Excel"""
    try:
        dataset = DataSet.objects.get(id=id)
        records = DataRecord.objects.filter(dataset=dataset)
        
        # Create DataFrame
        data = list(records.values('email_id', 'user', 'status', 'retries'))
        df = pd.DataFrame(data)
        
        # Create response
        format_type = request.GET.get('format', 'csv')
        if format_type == 'excel':
            response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            response['Content-Disposition'] = f'attachment; filename="{dataset.name}_export.xlsx"'
            df.to_excel(response, index=False)
        else:
            response = HttpResponse(content_type='text/csv')
            response['Content-Disposition'] = f'attachment; filename="{dataset.name}_export.csv"'
            df.to_csv(response, index=False)
        
        return response
    except DataSet.DoesNotExist:
        return Response({"error": "Dataset not found"}, status=404)

@api_view(['GET'])
def get_analytics_summary(request, id):
    """Get comprehensive analytics summary for dashboard"""
    try:
        dataset = DataSet.objects.get(id=id)
        records = DataRecord.objects.filter(dataset=dataset)
        
        total_records = records.count()
        
        # Status breakdown
        status_data = records.values('status').annotate(
            count=Count('status'),
            avg_retries=Avg('retries')
        ).order_by('status')
        
        # User performance
        user_data = records.values('user').annotate(
            total_records=Count('user'),
            success_count=Count('status', filter=Q(status__iexact='success')),
            avg_retries=Avg('retries')
        ).order_by('-total_records')[:10]  # Top 10 users
        
        # Overall metrics
        overall_stats = records.aggregate(
            avg_retries=Avg('retries'),
            total_retries=Sum('retries'),
            max_retries=Max('retries'),
            min_retries=Min('retries')
        )
        
        # Success rate calculation
        success_count = records.filter(status__iexact='success').count()
        success_rate = (success_count / total_records * 100) if total_records > 0 else 0
        
        return Response({
            "dataset_info": {
                "id": dataset.id,
                "name": dataset.name,
                "uploaded_at": dataset.uploaded_at.isoformat(),
                "total_records": total_records
            },
            "overall_metrics": {
                "total_records": total_records,
                "success_rate": round(success_rate, 2),
                "avg_retries": round(overall_stats['avg_retries'] or 0, 2),
                "total_retries": overall_stats['total_retries'] or 0
            },
            "status_breakdown": list(status_data),
            "top_users": list(user_data),
            "performance_indicators": {
                "efficiency_score": round(success_rate * (1 / (overall_stats['avg_retries'] or 1 + 1)), 2),
                "data_quality": round((total_records / (total_records + records.filter(retries__gt=3).count())) * 100, 2)
            }
        })
    except DataSet.DoesNotExist:
        return Response({"error": "Dataset not found"}, status=404)



@api_view(['GET'])
def get_realtime_metrics(request, id):
    try:
        dataset = DataSet.objects.get(id=id)
        records = DataRecord.objects.filter(dataset=dataset)

        # ✅ Basic counts
        total_records = records.count()
        success_count = records.filter(status__iexact='success').count()
        failed_count = records.filter(status__iexact='failed').count()
        sent_count = records.filter(status__iexact='sent').count()

        # ✅ ✅ ADD THESE (IMPORTANT 🔥)
        total_retries = records.aggregate(
            total=Sum('retries')
        )['total'] or 0

        average_retries = records.aggregate(
            avg=Avg('retries')
        )['avg'] or 0

        # ✅ Rates
        success_rate = (success_count / total_records * 100) if total_records > 0 else 0
        failure_rate = (failed_count / total_records * 100) if total_records > 0 else 0

        return Response({
            "timestamp": datetime.now().isoformat(),

            "metrics": {
                "total_records": total_records,
                "success_count": success_count,
                "failed_count": failed_count,
                "sent_count": sent_count,

                # ✅ ✅ REQUIRED FOR YOUR KPI
                "total_retries": total_retries,
                "average_retries": round(average_retries, 2),

                "success_rate": round(success_rate, 1),
                "failure_rate": round(failure_rate, 1),
            },

            "status": "active"
        })

    except DataSet.DoesNotExist:
        return Response({"error": "Dataset not found"}, status=404)

@api_view(['GET'])
def get_dashboard_overview(request):
    """Get overview of all datasets for dashboard landing page"""
    datasets = DataSet.objects.all().order_by('-uploaded_at')[:5]  # Last 5 datasets
    
    overview_data = []
    for dataset in datasets:
        records = DataRecord.objects.filter(dataset=dataset)
        total_records = records.count()
        success_count = records.filter(status__iexact='success').count()
        success_rate = (success_count / total_records * 100) if total_records > 0 else 0
        
        overview_data.append({
            "id": dataset.id,
            "name": dataset.name,
            "uploaded_at": dataset.uploaded_at.isoformat(),
            "total_records": total_records,
            "success_rate": round(success_rate, 1),
            "last_updated": dataset.uploaded_at.isoformat()
        })
    
    return Response({
        "total_datasets": DataSet.objects.count(),
        "recent_datasets": overview_data,
        "system_status": "operational"
    })
 


