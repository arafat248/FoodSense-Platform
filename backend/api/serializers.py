from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, FoodItem, InventoryItem, ConsumptionLog, Resource, FoodImage, ChatMessage


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password],
        min_length=8,
        error_messages={
            'required': 'Password is required.',
            'min_length': 'Password must be at least 8 characters long.',
        }
    )
    password2 = serializers.CharField(
        write_only=True, 
        required=True,
        error_messages={
            'required': 'Please confirm your password.',
        }
    )
    household_size = serializers.IntegerField(required=False, default=1)
    dietary_preferences = serializers.CharField(required=False, allow_blank=True, default='')
    budget_range = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, allow_null=True)
    location = serializers.CharField(required=False, allow_blank=True, default='')
    profile_picture = serializers.ImageField(required=False, allow_null=True)
    
    class Meta:
        model = User
        fields = ('email', 'password', 'password2', 'full_name', 'household_size', 
                  'dietary_preferences', 'budget_range', 'location', 'username', 'profile_picture')
        extra_kwargs = {
            'email': {
                'required': True,
                'error_messages': {
                    'required': 'Email is required.',
                    'invalid': 'Please enter a valid email address.',
                }
            },
            'full_name': {
                'required': True,
                'error_messages': {
                    'required': 'Full name is required.',
                }
            },
            'username': {'required': False},
        }
    
    def validate_password(self, value):
        """Validate password with custom error messages"""
        if not value:
            raise serializers.ValidationError("Password is required.")
        
        if len(value) < 8:
            raise serializers.ValidationError("Password must be at least 8 characters long.")
        
        try:
            validate_password(value)
        except Exception as e:
            # Convert Django ValidationError messages to a readable string
            if hasattr(e, 'messages'):
                error_messages = e.messages if isinstance(e.messages, list) else [str(e.messages)]
                raise serializers.ValidationError(error_messages)
            raise serializers.ValidationError(str(e))
        return value
    
    def validate(self, attrs):
        # Validate password match
        password = attrs.get('password')
        password2 = attrs.get('password2')
        
        if password and password2 and password != password2:
            raise serializers.ValidationError({"password2": "Password fields didn't match. Please make sure both passwords are the same."})
        
        # Validate password is provided
        if not password:
            raise serializers.ValidationError({"password": "Password is required."})
        
        if not password2:
            raise serializers.ValidationError({"password2": "Please confirm your password."})
        
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password2', None)
        user = User.objects.create_user(
            username=validated_data.get('username') or validated_data.get('email'),
            email=validated_data['email'],
            password=validated_data['password'],
            full_name=validated_data['full_name'],
            household_size=validated_data.get('household_size', 1),
            dietary_preferences=validated_data.get('dietary_preferences', '') or '',
            budget_range=validated_data.get('budget_range'),
            location=validated_data.get('location', '') or '',
            profile_picture=validated_data.get('profile_picture'),
        )
        return user


class UserSerializer(serializers.ModelSerializer):
    profile_picture_url = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'email', 'full_name', 'household_size', 'dietary_preferences', 
                  'budget_range', 'location', 'username', 'is_staff', 'profile_picture', 'profile_picture_url')
        read_only_fields = ('id', 'email', 'username', 'is_staff')
    
    def get_profile_picture_url(self, obj):
        if obj.profile_picture:
            try:
                request = self.context.get('request')
                if request:
                    url = request.build_absolute_uri(obj.profile_picture.url)
                    return url
                # Fallback if no request context
                if hasattr(obj.profile_picture, 'url'):
                    return obj.profile_picture.url
                return None
            except Exception as e:
                # If there's any error building the URL, return None
                print(f"Error building profile picture URL: {str(e)}")
                return None
        return None


class FoodItemSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = FoodItem
        fields = '__all__'
    
    def get_image_url(self, obj):
        if obj.image:
            try:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(obj.image.url)
                return obj.image.url
            except Exception as e:
                print(f"Error building food item image URL: {str(e)}")
                return None
        return None


class InventoryItemSerializer(serializers.ModelSerializer):
    food_item_name = serializers.CharField(source='food_item.name', read_only=True)
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = InventoryItem
        fields = '__all__'
        read_only_fields = ('user',)
    
    def get_image_url(self, obj):
        if obj.image:
            try:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(obj.image.url)
                return obj.image.url
            except Exception as e:
                print(f"Error building image URL: {str(e)}")
                return None
        return None


class ConsumptionLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConsumptionLog
        fields = '__all__'
        read_only_fields = ('user',)


class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = '__all__'


class FoodImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodImage
        fields = '__all__'
        read_only_fields = ('user', 'ocr_processed', 'extracted_data')


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = '__all__'
        read_only_fields = ('user',)

