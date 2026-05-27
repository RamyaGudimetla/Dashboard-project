from django.contrib import admin
from .models import DataSet, DataRecord

@admin.register(DataSet)
class DataSetAdmin(admin.ModelAdmin):
    list_display = ("id", "file", "uploaded_at")

@admin.register(DataRecord)
class DataRecordAdmin(admin.ModelAdmin):
    list_display = ("email_id", "user", "status", "retries", "dataset")
    list_filter = ("status", "user")
    search_fields = ("email_id", "user")