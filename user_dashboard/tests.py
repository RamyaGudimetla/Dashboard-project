from django.test import TestCase
from .models import DataSet, DataRecord
from django.utils import timezone

class DataSetModelTest(TestCase):

    def setUp(self):
        self.dataset = DataSet.objects.create(
            name="Test Dataset",
            file="datasets/sample.csv"
        )

    def test_dataset_creation(self):
        self.assertEqual(self.dataset.name, "Test Dataset")

    def test_dataset_str(self):
        self.assertEqual(str(self.dataset), "Test Dataset")

    def test_dataset_uploaded_at(self):
        self.assertIsNotNone(self.dataset.uploaded_at)


class DataRecordModelTest(TestCase):

    def setUp(self):
        self.dataset = DataSet.objects.create(
            name="Test Dataset",
            file="datasets/sample.csv"
        )

        self.record = DataRecord.objects.create(
            dataset=self.dataset,
            email_id=12345,
            user="Ramya",
            status="success",
            retries=2
        )

    def test_record_creation(self):
        self.assertEqual(self.record.user, "Ramya")
        self.assertEqual(self.record.status, "success")

    def test_foreign_key_relationship(self):
        self.assertEqual(self.record.dataset, self.dataset)

    def test_default_retries(self):
        new_record = DataRecord.objects.create(
            dataset=self.dataset,
            email_id=999,
            user="Test User",
            status="failed"
        )
        self.assertEqual(new_record.retries, 0)

    def test_record_str(self):
        expected = f"Email {self.record.email_id} - {self.record.user}"
        self.assertEqual(str(self.record), expected)

    def test_created_at_field(self):
        self.assertIsNotNone(self.record.created_at)

from django.test import TestCase
from user_dashboard.models import DataSet, DataRecord
from user_dashboard.serializers import DataSetSerializer, DataRecordSerializer


class DataSetSerializerTest(TestCase):

    def setUp(self):
        self.dataset = DataSet.objects.create(
            name="Test Dataset",
            file="datasets/sample.csv"
        )

    # ✅ Test serialization output
    def test_dataset_serializer(self):
        serializer = DataSetSerializer(self.dataset)
        data = serializer.data

        self.assertEqual(data["name"], "Test Dataset")
        self.assertIn("id", data)
        self.assertIn("uploaded_at", data)

    # ✅ Test fields
    def test_dataset_serializer_fields(self):
        serializer = DataSetSerializer()
        fields = serializer.Meta.fields

        self.assertEqual(fields, ["id", "name", "uploaded_at"])


class DataRecordSerializerTest(TestCase):

    def setUp(self):
        self.dataset = DataSet.objects.create(
            name="Test Dataset",
            file="datasets/sample.csv"
        )

        self.record = DataRecord.objects.create(
            dataset=self.dataset,
            email_id=101,
            user="Ramya",
            status="success",
            retries=2
        )

    # ✅ Test serialization output
    def test_datarecord_serializer(self):
        serializer = DataRecordSerializer(self.record)
        data = serializer.data

        self.assertEqual(data["user"], "Ramya")
        self.assertEqual(data["status"], "success")
        self.assertEqual(data["retries"], 2)
        self.assertEqual(data["email_id"], 101)

    # ✅ Test fields
    def test_datarecord_serializer_fields(self):
        serializer = DataRecordSerializer()
        fields = serializer.Meta.fields

        self.assertEqual(
            fields,
            ['id', 'dataset', 'email_id', 'user', 'status', 'retries', 'created_at']
        )

    # ✅ Test relationship
    def test_dataset_relationship(self):
        serializer = DataRecordSerializer(self.record)
        data = serializer.data

        self.assertEqual(data["dataset"], self.dataset.id)
from django.test import TestCase
from rest_framework.test import APIClient
from django.core.files.uploadedfile import SimpleUploadedFile
from .models import DataSet, DataRecord
import pandas as pd
import io


class DashboardAPITestCases(TestCase):

    def setUp(self):
        self.client = APIClient()

        # ✅ Create Dataset
        self.dataset = DataSet.objects.create(name="sample.csv")

        # ✅ Create Records
        DataRecord.objects.create(
            dataset=self.dataset,
            email_id=101,
            user="Ramya",
            status="success",
            retries=1
        )

        DataRecord.objects.create(
            dataset=self.dataset,
            email_id=102,
            user="John",
            status="failed",
            retries=3
        )

        DataRecord.objects.create(
            dataset=self.dataset,
            email_id=103,
            user="Ramya",
            status="sent",
            retries=2
        )

    # ✅ GET RECORDS
    def test_get_records(self):
        res = self.client.get("/dashboard/records/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 3)

    # ✅ DATASETS
    def test_get_datasets(self):
        res = self.client.get("/dashboard/datasets/")
        self.assertEqual(res.status_code, 200)

    # ✅ DATASET DETAILS
    def test_get_dataset_details(self):
        res = self.client.get(f"/dashboard/datasets/{self.dataset.id}/")
        self.assertEqual(res.status_code, 200)

    # ✅ FILTERS
    def test_filter_by_status(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/data/?status=success"
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["total_records"], 1)

    def test_filter_by_user(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/data/?user=Ramya"
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["total_records"], 2)

    # ✅ CHART DATA
    def test_chart_data_status_count(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/chart/?x=status&y=count"
        )
        self.assertEqual(res.status_code, 200)

    def test_chart_data_user_average(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/chart/?x=user&y=average"
        )
        self.assertEqual(res.status_code, 200)

    # ✅ DASHBOARD
    def test_dashboard(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/dashboard/"
        )
        self.assertEqual(res.status_code, 200)

    # ✅ ANALYTICS
    def test_analytics_summary(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/analytics/"
        )
        self.assertEqual(res.status_code, 200)

    # ✅ REALTIME
    def test_realtime_metrics(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/metrics/"
        )
        self.assertEqual(res.status_code, 200)

    # ✅ SEARCH
    def test_search_records(self):
        res = self.client.get(
            f"/dashboard/datasets/{self.dataset.id}/search/?column=user&value=Ramya"
        )
        self.assertEqual(res.status_code, 200)

    # ✅ DELETE
    def test_delete_dataset(self):
        res = self.client.delete(
            f"/dashboard/datasets/{self.dataset.id}/delete/"
        )
        self.assertEqual(res.status_code, 200)

 # ✅ EXPORT CSV
def test_export_csv(self):
    res = self.client.get(
        f"/dashboard/datasets/{self.dataset.id}/export/?format=csv",
        follow=True   # ✅ FIX
    )
    self.assertEqual(res.status_code, 200)


# ✅ EXPORT EXCEL
def test_export_excel(self):
    res = self.client.get(
        f"/dashboard/datasets/{self.dataset.id}/export/?format=excel",
        follow=True   # ✅ FIX
    )
    self.assertEqual(res.status_code, 200)

    # ✅ UPLOAD CSV
    def test_upload_csv_file(self):
        df = pd.DataFrame({
            "EmailID": [201],
            "User": ["TestUser"],
            "Status": ["success"],
            "Retries": [1]
        })

        buffer = io.StringIO()
        df.to_csv(buffer, index=False)
        buffer.seek(0)

        file = SimpleUploadedFile(
            "test.csv",
            buffer.getvalue().encode(),
            content_type="text/csv"
        )

        res = self.client.post(
            "/dashboard/upload/",
            {"file": file},
            format="multipart"
        )

        self.assertEqual(res.status_code, 200)

    # ✅ INVALID FILE
    def test_invalid_file_upload(self):
        file = SimpleUploadedFile(
            "test.txt",
            b"invalid data",
            content_type="text/plain"
        )

        res = self.client.post(
            "/dashboard/upload/",
            {"file": file},
            format="multipart"
        )

        self.assertEqual(res.status_code, 400)

    # ✅ DATASET NOT FOUND
    def test_dataset_not_found(self):
        res = self.client.get("/dashboard/datasets/999/metrics/")
        self.assertEqual(res.status_code, 404)

from django.test import TestCase
from django.urls import reverse, resolve
from user_dashboard import views


class URLTestCase(TestCase):

    def test_get_records_url(self):
        url = reverse("get_records")
        self.assertEqual(resolve(url).func, views.get_records)

    def test_upload_url(self):
        url = reverse("upload_file")
        self.assertEqual(resolve(url).func, views.upload_file)

    def test_get_datasets_url(self):
        url = reverse("get_datasets")
        self.assertEqual(resolve(url).func, views.get_datasets)

    def test_dataset_details_url(self):
        url = reverse("dataset_details", args=[1])
        self.assertEqual(resolve(url).func, views.get_dataset_details)

    def test_filtered_data_url(self):
        url = reverse("filtered_data", args=[1])
        self.assertEqual(resolve(url).func, views.get_filtered_data)

    def test_chart_url(self):
        url = reverse("chart_data", args=[1])
        self.assertEqual(resolve(url).func, views.get_chart_data)

    def test_dashboard_url(self):
        url = reverse("dashboard", args=[1])
        self.assertEqual(resolve(url).func, views.get_dashboard)

    def test_search_url(self):
        url = reverse("search", args=[1])
        self.assertEqual(resolve(url).func, views.search_records)

    def test_delete_url(self):
        url = reverse("delete_dataset", args=[1])
        self.assertEqual(resolve(url).func, views.delete_dataset)

    def test_export_url(self):
        url = reverse("export", args=[1])
        self.assertEqual(resolve(url).func, views.export_dataset)

    def test_analytics_url(self):
        url = reverse("analytics", args=[1])
        self.assertEqual(resolve(url).func, views.get_analytics_summary)

    def test_metrics_url(self):
        url = reverse("metrics", args=[1])
        self.assertEqual(resolve(url).func, views.get_realtime_metrics)

    def test_overview_url(self):
        url = reverse("overview")
        self.assertEqual(resolve(url).func, views.get_dashboard_overview)

from django.test import TestCase
import pandas as pd
from user_dashboard.services.data_processor import (
    validate_columns,
    clean_dataframe,
    get_chart_aggregation,
    get_dashboard_data
)
from user_dashboard.models import DataSet, DataRecord


class DataProcessorTestCase(TestCase):

    # =========================
    # VALIDATE COLUMNS
    # =========================
    def test_validate_columns_success(self):
        df = pd.DataFrame({
            "EmailID": [1],
            "User": ["Ramya"],
            "Status": ["success"],
            "Retries": [1]
        })

        self.assertTrue(validate_columns(df))

    def test_validate_columns_fail(self):
        df = pd.DataFrame({
            "EmailID": [1],
            "User": ["Ramya"]
        })

        self.assertFalse(validate_columns(df))

    # =========================
    # CLEAN DATAFRAME
    # =========================
    def test_clean_dataframe(self):
        df = pd.DataFrame({
            "EmailID": [1, None],
            "User": [" Ramya ", "  "],
            "Status": [" success ", None],
            "Retries": [None, 2]
        })

        cleaned = clean_dataframe(df)

        self.assertEqual(cleaned.iloc[0]["User"], "Ramya")
        self.assertEqual(cleaned.iloc[0]["Status"], "Success")
        self.assertEqual(cleaned.iloc[0]["Retries"], 0)

    # =========================
    # CHART AGGREGATION
    # =========================
    def setUp(self):
        self.dataset = DataSet.objects.create(name="test.csv")

        DataRecord.objects.create(
            dataset=self.dataset,
            email_id=1,
            user="Ramya",
            status="success",
            retries=2
        )

        DataRecord.objects.create(
            dataset=self.dataset,
            email_id=2,
            user="Ramya",
            status="failed",
            retries=3
        )

    def test_chart_aggregation_count(self):
        records = DataRecord.objects.all()
        labels, values = get_chart_aggregation(records, "status", "count")

        self.assertIn("success", labels)
        self.assertIn("failed", labels)
        self.assertEqual(sum(values), 2)

    def test_chart_aggregation_sum(self):
        records = DataRecord.objects.all()
        labels, values = get_chart_aggregation(records, "user", "sum")

        self.assertIn("Ramya", labels)
        self.assertEqual(values[0], 5)  # 2 + 3

    def test_chart_aggregation_avg(self):
        records = DataRecord.objects.all()
        labels, values = get_chart_aggregation(records, "user", "avg")

        self.assertIn("Ramya", labels)
        self.assertEqual(values[0], 2.5)

    def test_chart_invalid_param(self):
        records = DataRecord.objects.all()
        result = get_chart_aggregation(records, "user", "invalid")

        self.assertIsNone(result)

    # =========================
    # DASHBOARD DATA
    # =========================
    def test_dashboard_data(self):
        records = DataRecord.objects.all()
        data = get_dashboard_data(records)

        self.assertIn("status_chart", data)
        self.assertIn("user_chart", data)
        self.assertIn("retry_chart", data)

        self.assertTrue(len(data["status_chart"]) > 0)

from django.test import TestCase
from django.urls import resolve
from django.contrib import admin
from user_dashboard import views


class ProjectURLTestCase(TestCase):

    # ✅ TEST ADMIN URL
    def test_admin_url(self):
        resolver = resolve("/admin/")
        self.assertTrue(resolver.app_name == 'admin')

    # ✅ TEST DASHBOARD ROUTING (records)
    def test_dashboard_records_url(self):
        resolver = resolve("/dashboard/records/")
        self.assertEqual(resolver.func, views.get_records)

    # ✅ DATASETS LIST
    def test_dashboard_datasets_url(self):
        resolver = resolve("/dashboard/datasets/")
        self.assertEqual(resolver.func, views.get_datasets)

    # ✅ DATASET DETAILS
    def test_dataset_details_url(self):
        resolver = resolve("/dashboard/datasets/1/")
        self.assertEqual(resolver.func, views.get_dataset_details)

    # ✅ FILTERED DATA
    def test_filtered_data_url(self):
        resolver = resolve("/dashboard/datasets/1/data/")
        self.assertEqual(resolver.func, views.get_filtered_data)

    # ✅ CHART DATA
    def test_chart_url(self):
        resolver = resolve("/dashboard/datasets/1/chart/")
        self.assertEqual(resolver.func, views.get_chart_data)

    # ✅ DASHBOARD
    def test_dashboard_url(self):
        resolver = resolve("/dashboard/datasets/1/dashboard/")
        self.assertEqual(resolver.func, views.get_dashboard)

    # ✅ SEARCH
    def test_search_url(self):
        resolver = resolve("/dashboard/datasets/1/search/")
        self.assertEqual(resolver.func, views.search_records)

    # ✅ DELETE
    def test_delete_url(self):
        resolver = resolve("/dashboard/datasets/1/delete/")
        self.assertEqual(resolver.func, views.delete_dataset)

    # ✅ EXPORT
    def test_export_url(self):
        resolver = resolve("/dashboard/datasets/1/export/")
        self.assertEqual(resolver.func, views.export_dataset)

    # ✅ ANALYTICS
    def test_analytics_url(self):
        resolver = resolve("/dashboard/datasets/1/analytics/")
        self.assertEqual(resolver.func, views.get_analytics_summary)

    # ✅ METRICS
    def test_metrics_url(self):
        resolver = resolve("/dashboard/datasets/1/metrics/")
        self.assertEqual(resolver.func, views.get_realtime_metrics)

    # ✅ OVERVIEW
    def test_overview_url(self):
        resolver = resolve("/dashboard/dashboard/overview/")
        self.assertEqual(resolver.func, views.get_dashboard_overview)