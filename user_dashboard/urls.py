from django.urls import path
from . import views

urlpatterns = [
    path('records/', views.get_records, name='get_records'),
    path('upload/', views.upload_file, name='upload_file'),

    path("datasets/", views.get_datasets, name="get_datasets"),
    path("datasets/<int:id>/", views.get_dataset_details, name="dataset_details"),
    path("datasets/<int:id>/data/", views.get_filtered_data, name="filtered_data"),
    path("datasets/<int:id>/chart/", views.get_chart_data, name="chart_data"),
    path("datasets/<int:id>/dashboard/", views.get_dashboard, name="dashboard"),
    path("datasets/<int:dataset_id>/search/", views.search_records, name="search"),
    path("datasets/<int:id>/delete/", views.delete_dataset, name="delete_dataset"),

    path("datasets/<int:id>/export/", views.export_dataset, name='export'),
    path("datasets/<int:id>/analytics/", views.get_analytics_summary, name='analytics'),
    path("datasets/<int:id>/metrics/", views.get_realtime_metrics, name='metrics'),

    path("dashboard/overview/", views.get_dashboard_overview, name='overview'),
]