from rest_framework import serializers
from .models import DataSet,DataRecord

class DataSetSerializer(serializers.ModelSerializer):
    class Meta:
        model=DataSet
        fields=['id','name','uploaded_at']

class DataRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model=DataRecord
        fields=['id','dataset','email_id','user','status','retries','created_at']