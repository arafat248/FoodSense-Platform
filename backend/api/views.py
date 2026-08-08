from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Count, Sum

from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from datetime import timedelta
import traceback


from .models import User, FoodItem, InventoryItem, ConsumptionLog, Resource, FoodImage, ChatMessage
from .serializers import (
    UserRegistrationSerializer, UserSerializer, FoodItemSerializer,
    InventoryItemSerializer, ConsumptionLogSerializer, ResourceSerializer,
    FoodImageSerializer
)


# Mapping consumption categories to resource categories
CATEGORY_TO_RESOURCE_MAP = {
    'fruit': 'nutrition',
    'vegetable': 'nutrition',
    'protein': 'nutrition',
    'dairy': 'nutrition',
    'grain': 'nutrition',
    'beverage': 'nutrition',
    'snack': 'nutrition',
    'other': 'storage_tips',
}

def get_resource_category_for_consumption(category):
    """Map a consumption log category to a resource category."""
    key = (category or '').lower().strip()
    if key in CATEGORY_TO_RESOURCE_MAP:
        return CATEGORY_TO_RESOURCE_MAP[key]
    # Fallback: try to match based on keywords
    if 'waste' in key or 'expir' in key:
        return 'waste_reduction'
    if 'budget' in key or 'save' in key or 'cost' in key:
        return 'budget_tips'
    if 'meal' in key or 'recipe' in key or 'plan' in key:
        return 'meal_planning'
    if 'stor' in key or 'shelf' in key:
        return 'storage_tips'
    if 'nutr' in key or 'health' in key:
        return 'nutrition'
    if 'sustain' in key or 'eco' in key or 'green' in key:
        return 'sustainability'
    return None


@method_decorator(csrf_exempt, name='dispatch')
class RegisterView(APIView):
    # DRF runs authentication before permissions, so a stale/expired Bearer
    # token would make this AllowAny view fail with "Given token not valid for
    # any token type". Registration never needs an authenticated user, so skip
    # authentication entirely and ignore any Authorization header.
    authentication_classes = []
    permission_classes = [AllowAny]

    
    def post(self, request):
        try:
            # Log incoming data for debugging
            print("Registration request data keys:", list(request.data.keys()))
            print("Has profile_picture:", 'profile_picture' in request.data)
            print("Email:", request.data.get('email'))
            print("Full name:", request.data.get('full_name'))
            print("Has password:", 'password' in request.data)
            print("Has password2:", 'password2' in request.data)
            
            serializer = UserRegistrationSerializer(data=request.data)
            if serializer.is_valid():
                try:
                    user = serializer.save()
                    print(f"User created successfully: {user.email}")
                    
                    refresh = RefreshToken.for_user(user)
                    print("Refresh token created")
                    
                    # Try to serialize user data, catch any errors
                    try:
                        user_serializer = UserSerializer(user, context={'request': request})
                        user_data = user_serializer.data
                        print("User serialized successfully")
                    except Exception as e:
                        print(f"Error serializing user: {str(e)}")
                        print(traceback.format_exc())
                        # Return minimal user data if serialization fails
                        user_data = {
                            'id': user.id,
                            'email': user.email,
                            'full_name': user.full_name,
                            'profile_picture_url': None,
                        }
                    
                    response_data = {
                        'user': user_data,
                        'refresh': str(refresh),
                        'access': str(refresh.access_token),
                    }
                    
                    print("Sending response...")
                    return Response(response_data, status=status.HTTP_201_CREATED)
                    
                except Exception as e:
                    print(f"Error during user creation/serialization: {str(e)}")
                    print(traceback.format_exc())
                    return Response({
                        'error': 'Failed to create user',
                        'detail': str(e)
                    }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
            # Log validation errors for debugging
            print("Validation errors:", serializer.errors)
            return Response({
                'error': 'Validation failed',
                'errors': serializer.errors,
                'detail': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
        except Exception as e:
            print(f"Unexpected error in RegisterView: {str(e)}")
            print(traceback.format_exc())
            return Response({
                'error': 'Internal server error',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class LoginView(APIView):
    # Same reasoning as RegisterView: skip JWT authentication entirely on
    # login so stale tokens don't interfere.
    authentication_classes = []
    permission_classes = [AllowAny]

    
    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        
        if email and password:
            try:
                # Use filter().first() instead of get() to avoid MultipleObjectsReturned errors
                user = User.objects.filter(email=email).first()
                if not user:
                    return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
                user = authenticate(username=user.username, password=password)
                if user:
                    refresh = RefreshToken.for_user(user)
                    user_serializer = UserSerializer(user, context={'request': request})
                    return Response({
                        'user': user_serializer.data,
                        'refresh': str(refresh),
                        'access': str(refresh.access_token),
                    })
                return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
            except Exception as e:
                print(f"Login error: {str(e)}")
                return Response({'error': 'An error occurred during login'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response({'error': 'Email and password required'}, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user, context={'request': request})
        return Response(serializer.data)
    
    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class FoodItemViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = FoodItem.objects.all()
    serializer_class = FoodItemSerializer
    permission_classes = [IsAuthenticated]
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        category = request.query_params.get('category')
        if category:
            items = self.queryset.filter(category=category)
        else:
            items = self.queryset.all()
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)


class InventoryItemViewSet(viewsets.ModelViewSet):
    serializer_class = InventoryItemSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return InventoryItem.objects.filter(user=self.request.user)
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    def create(self, request, *args, **kwargs):
        try:
            print("Creating inventory item...")
            print("Request data keys:", list(request.data.keys()))
            print("Has image:", 'image' in request.data)
            return super().create(request, *args, **kwargs)
        except Exception as e:
            print(f"Error creating inventory item: {str(e)}")
            import traceback
            print(traceback.format_exc())
            raise
    
    @action(detail=False, methods=['get'])
    def expiring_soon(self, request):
        try:
            days = int(request.query_params.get('days', 7))
        except (TypeError, ValueError):
            days = 7
        days = max(days, 0)
        threshold = timezone.now().date() + timedelta(days=days)
        items = self.get_queryset().filter(
            expiration_date__lte=threshold,
            expiration_date__gte=timezone.now().date()
        )
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)


class ConsumptionLogViewSet(viewsets.ModelViewSet):
    serializer_class = ConsumptionLogSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return ConsumptionLog.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def weekly_summary(self, request):
        end_date = timezone.now().date()
        start_date = end_date - timedelta(days=7)
        logs = self.get_queryset().filter(date__gte=start_date, date__lte=end_date)
        
        summary = {}
        for log in logs:
            category = log.category
            if category not in summary:
                summary[category] = {'count': 0, 'total_quantity': 0}
            summary[category]['count'] += 1
            summary[category]['total_quantity'] += float(log.quantity)
        
        return Response(summary)


class ResourceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Resource.objects.all()
    serializer_class = ResourceSerializer
    permission_classes = [IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        category = request.query_params.get('category')
        if category:
            resources = self.queryset.filter(category=category)
        else:
            resources = self.queryset.all()
        serializer = self.get_serializer(resources, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def recommended(self, request):
        # Simple recommendation logic based on user's recent consumption
        user_logs = ConsumptionLog.objects.filter(user=request.user)
        recent_logs = user_logs.filter(date__gte=timezone.now().date() - timedelta(days=7))
        
        categories = recent_logs.values_list('category', flat=True).distinct()
        recommendations = []
        seen_resources = set()
        
        for category in categories:
            resource_category = get_resource_category_for_consumption(category)
            if not resource_category:
                continue
            resources = self.queryset.filter(category=resource_category)
            for resource in resources[:2]:  # Top 2 per category
                if resource.id in seen_resources:
                    continue
                seen_resources.add(resource.id)
                recommendations.append({
                    'resource': ResourceSerializer(resource).data,
                    'reason': f'Related to: {category.title()} category'
                })
        
        if not recommendations:
            # Default recommendations
            resources = self.queryset.all()[:5]
            for resource in resources:
                recommendations.append({
                    'resource': ResourceSerializer(resource).data,
                    'reason': 'General sustainability tips'
                })
        
        return Response(recommendations)


class FoodImageViewSet(viewsets.ModelViewSet):
    serializer_class = FoodImageSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return FoodImage.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # Recent logs
        recent_logs = ConsumptionLog.objects.filter(user=user)[:5]
        logs_serializer = ConsumptionLogSerializer(recent_logs, many=True)
        
        # Inventory summary
        inventory_count = InventoryItem.objects.filter(user=user).count()
        expiring_soon = InventoryItem.objects.filter(
            user=user,
            expiration_date__lte=timezone.now().date() + timedelta(days=7),
            expiration_date__gte=timezone.now().date()
        ).count()
        
        # Weekly consumption summary
        end_date = timezone.now().date()
        start_date = end_date - timedelta(days=7)
        weekly_logs = ConsumptionLog.objects.filter(
            user=user,
            date__gte=start_date,
            date__lte=end_date
        )
        category_summary = {}
        for log in weekly_logs:
            category = log.category
            if category not in category_summary:
                category_summary[category] = 0
            category_summary[category] += float(log.quantity)
        
        # Recommended resources
        recent_categories = weekly_logs.values_list('category', flat=True).distinct()
        recommended_resources = []
        seen_resource_ids = set()
        for category in recent_categories:
            resource_category = get_resource_category_for_consumption(category)
            if not resource_category:
                continue
            for resource in Resource.objects.filter(category=resource_category)[:3]:
                if resource.id in seen_resource_ids:
                    continue
                seen_resource_ids.add(resource.id)
                recommended_resources.append(resource)
        if not recommended_resources:
            recommended_resources = list(Resource.objects.all()[:3])
        resources_serializer = ResourceSerializer(recommended_resources, many=True)
        
        return Response({
            'user': UserSerializer(user, context={'request': request}).data,
            'recent_logs': logs_serializer.data,
            'inventory_summary': {
                'total_items': inventory_count,
                'expiring_soon': expiring_soon,
            },
            'weekly_summary': category_summary,
            'recommended_resources': resources_serializer.data,
        })


class TrackingView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # Basic tracking logic
        inventory_items = InventoryItem.objects.filter(user=user)
        consumption_logs = ConsumptionLog.objects.filter(user=user)
        
        # Category-based recommendations
        recent_categories = consumption_logs.filter(
            date__gte=timezone.now().date() - timedelta(days=7)
        ).values_list('category', flat=True).distinct()
        
        recommendations = []
        seen_resource_ids = set()
        for category in recent_categories:
            resource_category = get_resource_category_for_consumption(category)
            if not resource_category:
                continue
            resources = Resource.objects.filter(category=resource_category)
            for resource in resources[:1]:
                if resource.id in seen_resource_ids:
                    continue
                seen_resource_ids.add(resource.id)
                recommendations.append({
                    'resource': ResourceSerializer(resource).data,
                    'reason': f'Related to: {category.title()} category'
                })
        
        return Response({
            'total_inventory_items': inventory_items.count(),
            'total_logs': consumption_logs.count(),
            'recent_categories': list(recent_categories),
            'recommendations': recommendations,
        })


class ChatView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        message = request.data.get('message', '')
        if not message:
            return Response({'error': 'Message required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Simple rule-based chatbot (can be enhanced with OpenAI API)
        response = self._generate_response(request.user, message)
        
        chat_message = ChatMessage.objects.create(
            user=request.user,
            message=message,
            response=response
        )
        
        return Response({
            'response': response,
            'message_id': chat_message.id
        })
    
    def _generate_response(self, user, message):
        message_lower = message.lower()
        
        # Simple keyword-based responses
        if 'waste' in message_lower or 'reduce' in message_lower:
            return "To reduce food waste, try meal planning, proper storage, and using leftovers creatively. Check your inventory regularly and prioritize items expiring soon."
        elif 'budget' in message_lower or 'cheap' in message_lower or 'save' in message_lower:
            return "Save money by buying in-season produce, using coupons, meal prepping, and buying in bulk when possible. Plan meals around items you already have."
        elif 'nutrition' in message_lower or 'healthy' in message_lower:
            return "For balanced nutrition, include a variety of fruits, vegetables, whole grains, and proteins. Check your consumption logs to see if you're getting enough variety."
        elif 'expir' in message_lower or 'spoiled' in message_lower:
            return "Check items expiring soon in your inventory. Use FIFO (First In, First Out) method and store items properly to extend their shelf life."
        elif 'meal' in message_lower or 'recipe' in message_lower:
            return "Plan meals using items in your inventory to reduce waste. Try to use items expiring soon first. Check the resources section for meal planning tips."
        elif 'inventory' in message_lower:
            inventory_count = InventoryItem.objects.filter(user=user).count()
            return f"You currently have {inventory_count} items in your inventory. Check items expiring soon to prioritize consumption."
        else:
            return "I'm NourishBot, here to help with food waste reduction, nutrition, and budget planning. Ask me about waste reduction, budgeting, nutrition, expiration, or meal planning!"


# AI Features

class AIConsumptionAnalyzerView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        try:
            weeks = int(request.query_params.get('weeks', 4))
        except (TypeError, ValueError):
            weeks = 4
        weeks = max(weeks, 1)
        
        end_date = timezone.now().date()
        start_date = end_date - timedelta(weeks=weeks)
        
        logs = ConsumptionLog.objects.filter(
            user=user,
            date__gte=start_date,
            date__lte=end_date
        )
        
        # Analyze patterns
        patterns = {}
        daily_patterns = {}
        
        for log in logs:
            category = log.category
            day_of_week = log.date.weekday()  # 0 = Monday, 6 = Sunday
            
            if category not in patterns:
                patterns[category] = {
                    'total_quantity': 0,
                    'count': 0,
                    'days': set(),
                    'avg_per_day': 0
                }
            
            patterns[category]['total_quantity'] += float(log.quantity)
            patterns[category]['count'] += 1
            patterns[category]['days'].add(day_of_week)
            
            if day_of_week not in daily_patterns:
                daily_patterns[day_of_week] = {}
            if category not in daily_patterns[day_of_week]:
                daily_patterns[day_of_week][category] = 0
            daily_patterns[day_of_week][category] += float(log.quantity)
        
        # Calculate averages and detect patterns
        for category, data in patterns.items():
            days_count = (end_date - start_date).days + 1
            data['avg_per_day'] = data['total_quantity'] / days_count if days_count > 0 else 0
            data['days'] = list(data['days'])
        
        # Detect over/under consumption
        insights = []
        category_standards = {
            'fruit': 2.0,
            'vegetable': 3.0,
            'protein': 1.5,
            'dairy': 1.0,
            'grain': 2.0,
        }
        
        for category, data in patterns.items():
            standard = category_standards.get(category.lower(), 1.0)
            if data['avg_per_day'] < standard * 0.5:
                insights.append({
                    'type': 'under_consumption',
                    'category': category,
                    'message': f'Low {category} intake detected. Consider increasing consumption.'
                })
            elif data['avg_per_day'] > standard * 2:
                insights.append({
                    'type': 'over_consumption',
                    'category': category,
                    'message': f'High {category} intake detected.'
                })
        
        # Weekly trends
        weekly_trends = {}
        for day, categories in daily_patterns.items():
            day_name = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][day]
            weekly_trends[day_name] = categories
        
        # Predict waste (simple formula based on consumption frequency)
        waste_predictions = []
        inventory_items = InventoryItem.objects.filter(user=user)
        for item in inventory_items:
            if item.expiration_date:
                days_until_exp = (item.expiration_date - timezone.now().date()).days
                category_logs = logs.filter(category=item.category)
                avg_consumption = category_logs.aggregate(Sum('quantity'))['quantity__sum'] or 0
                consumption_rate = avg_consumption / weeks if weeks > 0 else 0
                
                if 3 <= days_until_exp <= 7 and consumption_rate < float(item.quantity) / days_until_exp:
                    waste_predictions.append({
                        'item': item.item_name,
                        'risk_score': min(100, (7 - days_until_exp) * 15),
                        'days_until_expiry': days_until_exp,
                        'reason': 'Low consumption rate compared to expiration timeline'
                    })
        
        return Response({
            'patterns': patterns,
            'weekly_trends': weekly_trends,
            'insights': insights,
            'waste_predictions': waste_predictions,
            'heatmap_data': {
                'categories': list(patterns.keys()),
                'daily_distribution': daily_patterns
            }
        })


class AIMealOptimizationView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        user = request.user
        
        # Parse budget with safe fallback
        try:
            budget = float(request.data.get('budget', user.budget_range or 50.0))
        except (TypeError, ValueError):
            budget = float(user.budget_range) if user.budget_range else 50.0
        budget = max(budget, 0)
        
        # Parse days with safe fallback
        try:
            days = int(request.data.get('days', 7))
        except (TypeError, ValueError):
            days = 7
        days = max(days, 1)
        
        # Get user's inventory
        inventory_items = InventoryItem.objects.filter(user=user)
        
        # Get available food items
        food_items = FoodItem.objects.all()
        
        # Simple optimization: prioritize inventory items, then suggest affordable options
        meal_plan = []
        used_inventory = []
        remaining_budget = budget
        max_meals = days * 3  # 3 meals per day
        
        # Use inventory items first
        for item in inventory_items:
            if len(meal_plan) >= max_meals:
                break
            if item.expiration_date and (item.expiration_date - timezone.now().date()).days <= 3:
                # High priority: expiring soon
                meal_plan.append({
                    'day': len(meal_plan) % days + 1,
                    'item': item.item_name,
                    'quantity': float(item.quantity),
                    'source': 'inventory',
                    'priority': 'high',
                    'estimated_cost': 0
                })
                used_inventory.append(item.id)
        
        # Fill remaining meals with affordable options
        affordable_items = food_items.order_by('sample_cost_per_unit')[:20]
        
        meal_categories = ['breakfast', 'lunch', 'dinner']
        used_food_item_ids = set()
        
        for day in range(1, days + 1):
            if len(meal_plan) >= max_meals:
                break
            for meal_type in meal_categories:
                if len(meal_plan) >= max_meals:
                    break
                
                # Find affordable item not already used
                for food_item in affordable_items:
                    if food_item.id in used_food_item_ids:
                        continue
                    if remaining_budget >= float(food_item.sample_cost_per_unit):
                        meal_plan.append({
                            'day': day,
                            'meal_type': meal_type,
                            'item': food_item.name,
                            'quantity': 1,
                            'source': 'suggested',
                            'estimated_cost': float(food_item.sample_cost_per_unit),
                            'category': food_item.category
                        })
                        used_food_item_ids.add(food_item.id)
                        remaining_budget -= float(food_item.sample_cost_per_unit)
                        break
        
        # Generate shopping list (items not already in meal plan)
        meal_plan_item_names = {m['item'].lower() for m in meal_plan}
        shopping_list = []
        for food_item in affordable_items[:15]:
            if food_item.name.lower() not in meal_plan_item_names:
                shopping_list.append({
                    'item': food_item.name,
                    'estimated_cost': float(food_item.sample_cost_per_unit),
                    'category': food_item.category
                })
        
        total_cost = sum(m.get('estimated_cost', 0) for m in meal_plan)
        
        return Response({
            'meal_plan': meal_plan,
            'shopping_list': shopping_list[:15],
            'total_estimated_cost': total_cost,
            'remaining_budget': remaining_budget,
            'budget_utilization': (total_cost / budget * 100) if budget > 0 else 0,
            'inventory_items_used': len(used_inventory)
        })


class AIExpirationPredictionView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        inventory_items = InventoryItem.objects.filter(user=user)
        consumption_logs = ConsumptionLog.objects.filter(user=user)
        
        # Calculate consumption frequency by category
        category_consumption = {}
        for log in consumption_logs.filter(date__gte=timezone.now().date() - timedelta(days=30)):
            category = log.category
            if category not in category_consumption:
                category_consumption[category] = {'total': 0, 'days': 0}
            category_consumption[category]['total'] += float(log.quantity)
            category_consumption[category]['days'] += 1
        
        # Predict expiration risks
        risk_items = []
        today = timezone.now().date()
        
        for item in inventory_items:
            if not item.expiration_date:
                continue
            
            days_until_exp = (item.expiration_date - today).days
            category_avg = category_consumption.get(item.category, {}).get('total', 0) / max(
                category_consumption.get(item.category, {}).get('days', 1), 1
            )
            
            # Risk calculation
            risk_score = 0
            if days_until_exp <= 3:
                risk_score = 90
            elif days_until_exp <= 7:
                risk_score = 70
            elif days_until_exp <= 14:
                risk_score = 40
            
            # Adjust based on consumption rate
            if category_avg > 0:
                consumption_needed = float(item.quantity) / days_until_exp if days_until_exp > 0 else float(item.quantity)
                if category_avg < consumption_needed * 0.7:
                    risk_score += 15
            
            # Seasonality (dummy rule: fruits expire faster in warm months)
            month = today.month
            if item.category.lower() in ['fruit', 'vegetable'] and month in [6, 7, 8]:
                risk_score += 10
            
            if risk_score > 30:
                risk_items.append({
                    'item': item.item_name,
                    'expiration_date': str(item.expiration_date),
                    'days_until_expiry': days_until_exp,
                    'risk_score': min(100, risk_score),
                    'priority': 'high' if risk_score >= 70 else 'medium' if risk_score >= 50 else 'low',
                    'recommendation': self._get_recommendation(risk_score, days_until_exp, item.category)
                })
        
        # Sort by risk score
        risk_items.sort(key=lambda x: x['risk_score'], reverse=True)
        
        return Response({
            'high_risk_items': [item for item in risk_items if item['risk_score'] >= 70],
            'medium_risk_items': [item for item in risk_items if 50 <= item['risk_score'] < 70],
            'low_risk_items': [item for item in risk_items if item['risk_score'] < 50],
            'total_risky_items': len(risk_items)
        })
    
    def _get_recommendation(self, risk_score, days_until_exp, category):
        if risk_score >= 70:
            return f"Use immediately! Item expires in {days_until_exp} days. Consider meal planning around this {category}."
        elif risk_score >= 50:
            return f"Plan to use within {days_until_exp} days. Check recipes that use {category}."
        else:
            return "Item is safe for now, but monitor expiration date."



class AIWasteEstimationView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        period = request.query_params.get('period', 'week')  # week or month
        
        days = 7 if period == 'week' else 30

        inventory_items = InventoryItem.objects.filter(user=user)

        expired_items = inventory_items.filter(expiration_date__lt=timezone.now().date())
        expiring_soon = inventory_items.filter(
            expiration_date__gte=timezone.now().date(),
            expiration_date__lte=timezone.now().date() + timedelta(days=7)
        )
        
        # Estimate waste
        estimated_waste_grams = 0
        estimated_waste_cost = 0
        
        for item in expired_items:
            # Assume 100% waste for expired items
            estimated_waste_grams += float(item.quantity) * 100  # Rough estimate: 100g per unit
            # Get cost from food items or use default
            try:
                food_item = FoodItem.objects.filter(name__icontains=item.item_name).first()
                if food_item:
                    estimated_waste_cost += float(food_item.sample_cost_per_unit) * float(item.quantity)
                else:
                    estimated_waste_cost += 2.0 * float(item.quantity)  # Default $2 per unit
            except:
                estimated_waste_cost += 2.0 * float(item.quantity)
        
        for item in expiring_soon:
            # Assume 30% waste risk for items expiring soon
            estimated_waste_grams += float(item.quantity) * 30
            try:
                food_item = FoodItem.objects.filter(name__icontains=item.item_name).first()
                if food_item:
                    estimated_waste_cost += float(food_item.sample_cost_per_unit) * float(item.quantity) * 0.3
                else:
                    estimated_waste_cost += 2.0 * float(item.quantity) * 0.3
            except:
                estimated_waste_cost += 2.0 * float(item.quantity) * 0.3
        
        # Projections
        weekly_projection = {
            'grams': estimated_waste_grams * (7 / days) if days > 0 else 0,
            'cost': estimated_waste_cost * (7 / days) if days > 0 else 0
        }
        
        monthly_projection = {
            'grams': estimated_waste_grams * (30 / days) if days > 0 else 0,
            'cost': estimated_waste_cost * (30 / days) if days > 0 else 0
        }
        
        # Community average (dummy data)
        community_avg = {
            'weekly_grams': 500,
            'weekly_cost': 15.0,
            'monthly_grams': 2000,
            'monthly_cost': 60.0
        }
        
        comparison = {
            'weekly': {
                'user': weekly_projection['grams'],
                'community': community_avg['weekly_grams'],
                'difference_percent': ((weekly_projection['grams'] - community_avg['weekly_grams']) / community_avg['weekly_grams'] * 100) if community_avg['weekly_grams'] > 0 else 0
            },
            'monthly': {
                'user': monthly_projection['grams'],
                'community': community_avg['monthly_grams'],
                'difference_percent': ((monthly_projection['grams'] - community_avg['monthly_grams']) / community_avg['monthly_grams'] * 100) if community_avg['monthly_grams'] > 0 else 0
            }
        }
        
        return Response({
            'current_period': {
                'grams': estimated_waste_grams,
                'cost': estimated_waste_cost,
                'expired_items_count': expired_items.count(),
                'expiring_soon_count': expiring_soon.count()
            },
            'projections': {
                'weekly': weekly_projection,
                'monthly': monthly_projection
            },
            'community_comparison': comparison,
            'impact': {
                'co2_equivalent_kg': estimated_waste_grams * 0.002,  # Rough estimate
                'water_wasted_liters': estimated_waste_grams * 0.5  # Rough estimate
            }
        })


class OCRProcessImageView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        image_id = request.data.get('image_id')
        if not image_id:
            return Response({'error': 'image_id required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            food_image = FoodImage.objects.get(id=image_id, user=request.user)
        except FoodImage.DoesNotExist:
            return Response({'error': 'Image not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Simulate OCR processing (in production, use Tesseract or Google Vision API)
        # For now, return dummy extracted data
        extracted_data = {
            'items': [
                {'name': 'Apple', 'quantity': '3', 'unit': 'pieces'},
                {'name': 'Milk', 'quantity': '1', 'unit': 'gallon'},
            ],
            'confidence': 0.85,
            'processing_method': 'simulated'
        }
        
        food_image.ocr_processed = True
        food_image.extracted_data = extracted_data
        food_image.save()
        
        return Response({
            'extracted_data': extracted_data,
            'message': 'OCR processing completed. Review and confirm items to add to inventory.'
        })


# Bonus Feature: Admin Panel
class AdminAnalyticsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Check if user is staff/admin
        if not request.user.is_staff:
            return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        # Active users
        total_users = User.objects.count()
        active_users = User.objects.filter(
            consumption_logs__date__gte=timezone.now().date() - timedelta(days=30)
        ).distinct().count()
        
        # Popular foods
        popular_foods = ConsumptionLog.objects.values('item_name').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        
        # Category trends
        category_trends = ConsumptionLog.objects.values('category').annotate(
            total_quantity=Sum('quantity'),
            count=Count('id')
        ).order_by('-total_quantity')
        
        # Inventory statistics
        total_inventory_items = InventoryItem.objects.count()
        expiring_items = InventoryItem.objects.filter(
            expiration_date__lte=timezone.now().date() + timedelta(days=7),
            expiration_date__gte=timezone.now().date()
        ).count()
        
        # Resource popularity
        resource_categories = Resource.objects.values('category').annotate(
            count=Count('id')
        )
        
        # User engagement
        users_with_logs = User.objects.filter(consumption_logs__isnull=False).distinct().count()
        users_with_inventory = User.objects.filter(inventory_items__isnull=False).distinct().count()
        
        return Response({
            'users': {
                'total': total_users,
                'active': active_users,
                'with_logs': users_with_logs,
                'with_inventory': users_with_inventory,
            },
            'popular_foods': list(popular_foods),
            'category_trends': list(category_trends),
            'inventory': {
                'total_items': total_inventory_items,
                'expiring_soon': expiring_items,
            },
            'resources': {
                'by_category': list(resource_categories),
                'total': Resource.objects.count(),
            },
            'engagement_rate': (active_users / total_users * 100) if total_users > 0 else 0
        })

