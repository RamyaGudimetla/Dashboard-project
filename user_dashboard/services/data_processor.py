import pandas as pd
from django.db.models import Count, Sum, Avg 

def validate_columns(df):
    required_columns = ['EmailID', 'User', 'Status', 'Retries']
    return all(col in df.columns for col in required_columns)

def clean_dataframe(df):
    df = df.dropna(how='all')
    df.columns = df.columns.str.strip()
    df['User'] = df['User'].astype(str).str.strip()
    df['Status'] = df['Status'].astype(str).str.strip().str.capitalize()
    df['Retries'] = df['Retries'].fillna(0).astype(int)
    return df
 
def get_chart_aggregation(queryset, x, y):
    if y == 'count':
        data = queryset.values(x).annotate(value=Count(x))
 
    elif y == 'sum':
        data = queryset.values(x).annotate(value=Sum('retries'))
 
    elif y == 'avg':
        data = queryset.values(x).annotate(value=Avg('retries'))
 
    else:
        return None
 
    labels = [item[x] for item in data]
    values = [item['value'] for item in data]
 
    return labels, values
 
def get_dashboard_data(records):
    return {
        "status_chart": list(records.values('status').annotate(count=Count('status'))),
        "user_chart": list(records.values('user').annotate(count=Count('user'))),
        "retry_chart": list(records.values('retries').annotate(count=Count('retries')))
    }

