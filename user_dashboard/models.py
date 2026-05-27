from django.db import models

class DataSet(models.Model):
    name = models.CharField(max_length=100)
    file=models.FileField(upload_to='datasets/')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class DataRecord(models.Model):
    dataset = models.ForeignKey(DataSet, on_delete=models.CASCADE)
    email_id=models.IntegerField()
    user=models.CharField(max_length=100)
    status=models.CharField(max_length=50)
    retries=models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Email {self.email_id} - {self.user}"