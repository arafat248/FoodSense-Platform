from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    """Custom User model with additional fields"""
    full_name = models.CharField(max_length=255)
    household_size = models.IntegerField(default=1)
    dietary_preferences = models.CharField(max_length=255, blank=True)  # e.g., "vegetarian,vegan"
    budget_range = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    location = models.CharField(max_length=255, blank=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/', null=True, blank=True)
    
    def __str__(self):
        return self.email


class FoodItem(models.Model):
    """Food items database with seeded data"""
    CATEGORY_CHOICES = [
        ('fruit', 'Fruit'),
        ('vegetable', 'Vegetable'),
        ('dairy', 'Dairy'),
        ('grain', 'Grain'),
        ('protein', 'Protein'),
        ('beverage', 'Beverage'),
        ('snack', 'Snack'),
        ('other', 'Other'),
    ]
    
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    typical_expiration_days = models.IntegerField()
    sample_cost_per_unit = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50, default='unit')
    image = models.ImageField(upload_to='food_items/', null=True, blank=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.name


class InventoryItem(models.Model):
    """User's inventory items"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='inventory_items')
    food_item = models.ForeignKey(FoodItem, on_delete=models.CASCADE, null=True, blank=True)
    item_name = models.CharField(max_length=255)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50, default='unit')
    purchase_date = models.DateField(default=timezone.now)
    expiration_date = models.DateField(null=True, blank=True)
    category = models.CharField(max_length=50, blank=True)
    image = models.ImageField(upload_to='inventory_items/', null=True, blank=True)
    
    class Meta:
        ordering = ['-purchase_date']
    
    def __str__(self):
        return f"{self.item_name} - {self.user.email}"


class ConsumptionLog(models.Model):
    """Daily food consumption logs"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='consumption_logs')
    item_name = models.CharField(max_length=255)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50, default='unit')
    category = models.CharField(max_length=50)
    date = models.DateField(default=timezone.now)
    notes = models.TextField(blank=True)
    
    class Meta:
        ordering = ['-date']
    
    def __str__(self):
        return f"{self.item_name} - {self.user.email} - {self.date}"


class Resource(models.Model):
    """Resources for sustainable practices"""
    CATEGORY_CHOICES = [
        ('waste_reduction', 'Waste Reduction'),
        ('budget_tips', 'Budget Tips'),
        ('meal_planning', 'Meal Planning'),
        ('storage_tips', 'Storage Tips'),
        ('nutrition', 'Nutrition'),
        ('sustainability', 'Sustainability'),
    ]
    
    TYPE_CHOICES = [
        ('article', 'Article'),
        ('video', 'Video'),
        ('tip', 'Tip'),
        ('guide', 'Guide'),
    ]
    
    title = models.CharField(max_length=255)
    description = models.TextField()
    url = models.URLField(blank=True)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    resource_type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    
    class Meta:
        ordering = ['id']
    
    def __str__(self):
        return self.title


class FoodImage(models.Model):
    """Uploaded food images for OCR processing"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='food_images')
    image = models.ImageField(upload_to='food_images/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    ocr_processed = models.BooleanField(default=False)
    extracted_data = models.JSONField(null=True, blank=True)
    associated_inventory = models.ForeignKey(InventoryItem, on_delete=models.SET_NULL, null=True, blank=True)
    
    class Meta:
        ordering = ['-uploaded_at']
    
    def __str__(self):
        return f"Image - {self.user.email} - {self.uploaded_at}"


class ChatMessage(models.Model):
    """Chat messages for NourishBot"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='chat_messages')
    message = models.TextField()
    response = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Chat - {self.user.email} - {self.created_at}"

