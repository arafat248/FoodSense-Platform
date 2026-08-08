from django.core.management.base import BaseCommand
from api.models import FoodItem, Resource


class Command(BaseCommand):
    help = 'Seeds the database with food items and resources'

    def handle(self, *args, **options):
        # Seed Food Items
        food_items = [
            {'name': 'Apple', 'category': 'fruit', 'typical_expiration_days': 30, 'sample_cost_per_unit': 0.50, 'unit': 'piece'},
            {'name': 'Banana', 'category': 'fruit', 'typical_expiration_days': 7, 'sample_cost_per_unit': 0.30, 'unit': 'piece'},
            {'name': 'Orange', 'category': 'fruit', 'typical_expiration_days': 14, 'sample_cost_per_unit': 0.60, 'unit': 'piece'},
            {'name': 'Strawberries', 'category': 'fruit', 'typical_expiration_days': 5, 'sample_cost_per_unit': 3.00, 'unit': 'pint'},
            {'name': 'Tomato', 'category': 'vegetable', 'typical_expiration_days': 7, 'sample_cost_per_unit': 0.80, 'unit': 'piece'},
            {'name': 'Carrot', 'category': 'vegetable', 'typical_expiration_days': 21, 'sample_cost_per_unit': 0.20, 'unit': 'piece'},
            {'name': 'Broccoli', 'category': 'vegetable', 'typical_expiration_days': 7, 'sample_cost_per_unit': 2.50, 'unit': 'bunch'},
            {'name': 'Spinach', 'category': 'vegetable', 'typical_expiration_days': 5, 'sample_cost_per_unit': 2.00, 'unit': 'bunch'},
            {'name': 'Milk', 'category': 'dairy', 'typical_expiration_days': 7, 'sample_cost_per_unit': 3.50, 'unit': 'gallon'},
            {'name': 'Cheese', 'category': 'dairy', 'typical_expiration_days': 14, 'sample_cost_per_unit': 4.00, 'unit': 'block'},
            {'name': 'Yogurt', 'category': 'dairy', 'typical_expiration_days': 14, 'sample_cost_per_unit': 1.00, 'unit': 'container'},
            {'name': 'Eggs', 'category': 'protein', 'typical_expiration_days': 30, 'sample_cost_per_unit': 3.00, 'unit': 'dozen'},
            {'name': 'Chicken Breast', 'category': 'protein', 'typical_expiration_days': 3, 'sample_cost_per_unit': 5.00, 'unit': 'pound'},
            {'name': 'Rice', 'category': 'grain', 'typical_expiration_days': 365, 'sample_cost_per_unit': 2.00, 'unit': 'pound'},
            {'name': 'Bread', 'category': 'grain', 'typical_expiration_days': 7, 'sample_cost_per_unit': 2.50, 'unit': 'loaf'},
            {'name': 'Pasta', 'category': 'grain', 'typical_expiration_days': 730, 'sample_cost_per_unit': 1.50, 'unit': 'box'},
            {'name': 'Water', 'category': 'beverage', 'typical_expiration_days': 730, 'sample_cost_per_unit': 1.00, 'unit': 'bottle'},
            {'name': 'Orange Juice', 'category': 'beverage', 'typical_expiration_days': 7, 'sample_cost_per_unit': 3.00, 'unit': 'carton'},
            {'name': 'Potato Chips', 'category': 'snack', 'typical_expiration_days': 90, 'sample_cost_per_unit': 3.50, 'unit': 'bag'},
            {'name': 'Crackers', 'category': 'snack', 'typical_expiration_days': 180, 'sample_cost_per_unit': 2.00, 'unit': 'box'},
        ]
        
        for item_data in food_items:
            FoodItem.objects.get_or_create(
                name=item_data['name'],
                defaults=item_data
            )
        
        self.stdout.write(self.style.SUCCESS(f'Created {len(food_items)} food items'))
        
        # Seed Resources
        resources = [
            {
                'title': '10 Tips to Reduce Food Waste',
                'description': 'Learn practical strategies to minimize food waste in your household, including meal planning, proper storage, and creative leftover recipes.',
                'url': 'https://example.com/waste-reduction-tips',
                'category': 'waste_reduction',
                'resource_type': 'article'
            },
            {
                'title': 'Meal Planning on a Budget',
                'description': 'Discover how to plan nutritious meals while staying within your budget. Includes shopping lists and cost-saving strategies.',
                'url': 'https://example.com/budget-meal-planning',
                'category': 'budget_tips',
                'resource_type': 'guide'
            },
            {
                'title': 'Proper Food Storage Guide',
                'description': 'Comprehensive guide on how to store different types of food to maximize freshness and extend shelf life.',
                'url': 'https://example.com/storage-guide',
                'category': 'storage_tips',
                'resource_type': 'article'
            },
            {
                'title': 'Weekly Meal Prep Tutorial',
                'description': 'Step-by-step video tutorial on meal prepping for the week to save time and reduce waste.',
                'url': 'https://example.com/meal-prep-video',
                'category': 'meal_planning',
                'resource_type': 'video'
            },
            {
                'title': 'Nutritional Balance Basics',
                'description': 'Understanding macronutrients and how to create balanced meals that meet your nutritional needs.',
                'url': 'https://example.com/nutrition-basics',
                'category': 'nutrition',
                'resource_type': 'article'
            },
            {
                'title': 'Sustainable Eating Practices',
                'description': 'Learn about sustainable food choices and their impact on the environment and your health.',
                'url': 'https://example.com/sustainable-eating',
                'category': 'sustainability',
                'resource_type': 'article'
            },
            {
                'title': 'Dairy Storage Best Practices',
                'description': 'Tips for storing dairy products to maintain freshness and prevent spoilage.',
                'url': 'https://example.com/dairy-storage',
                'category': 'storage_tips',
                'resource_type': 'tip'
            },
            {
                'title': 'Budget-Friendly Protein Sources',
                'description': 'Affordable protein options that provide nutrition without breaking the bank.',
                'url': 'https://example.com/budget-protein',
                'category': 'budget_tips',
                'resource_type': 'article'
            },
            {
                'title': 'Leftover Transformation Ideas',
                'description': 'Creative recipes to transform leftovers into delicious new meals and reduce waste.',
                'url': 'https://example.com/leftover-ideas',
                'category': 'waste_reduction',
                'resource_type': 'guide'
            },
            {
                'title': 'Vegetable Storage Tips',
                'description': 'How to store vegetables properly to keep them fresh longer and reduce waste.',
                'url': 'https://example.com/vegetable-storage',
                'category': 'storage_tips',
                'resource_type': 'tip'
            },
            {
                'title': 'Meal Planning Template',
                'description': 'Downloadable template to help you plan meals for the week and create efficient shopping lists.',
                'url': 'https://example.com/meal-plan-template',
                'category': 'meal_planning',
                'resource_type': 'guide'
            },
            {
                'title': 'Understanding Food Labels',
                'description': 'Learn to read and understand food labels to make informed purchasing decisions.',
                'url': 'https://example.com/food-labels',
                'category': 'nutrition',
                'resource_type': 'article'
            },
            {
                'title': 'Reducing Plastic Waste in Food',
                'description': 'Strategies to minimize plastic packaging and adopt more sustainable food shopping habits.',
                'url': 'https://example.com/plastic-reduction',
                'category': 'sustainability',
                'resource_type': 'article'
            },
            {
                'title': 'Quick Budget Meals Under $5',
                'description': 'Collection of nutritious meal recipes that cost less than $5 per serving.',
                'url': 'https://example.com/budget-meals',
                'category': 'budget_tips',
                'resource_type': 'guide'
            },
            {
                'title': 'Fruit Ripening and Storage',
                'description': 'Guide on how to ripen fruits properly and store them to maximize freshness.',
                'url': 'https://example.com/fruit-storage',
                'category': 'storage_tips',
                'resource_type': 'tip'
            },
            {
                'title': 'Community Food Sharing Programs',
                'description': 'Information about local food sharing initiatives and how to participate.',
                'url': 'https://example.com/food-sharing',
                'category': 'sustainability',
                'resource_type': 'article'
            },
            {
                'title': 'Nutritional Meal Prep Ideas',
                'description': 'Healthy meal prep recipes that balance nutrition, taste, and convenience.',
                'url': 'https://example.com/nutritional-meal-prep',
                'category': 'nutrition',
                'resource_type': 'video'
            },
            {
                'title': 'Smart Shopping Strategies',
                'description': 'Tips for smart grocery shopping that save money and reduce waste.',
                'url': 'https://example.com/smart-shopping',
                'category': 'budget_tips',
                'resource_type': 'article'
            },
            {
                'title': 'Freezer Organization Tips',
                'description': 'How to organize your freezer to prevent food waste and make meal planning easier.',
                'url': 'https://example.com/freezer-organization',
                'category': 'storage_tips',
                'resource_type': 'tip'
            },
            {
                'title': 'Seasonal Eating Guide',
                'description': 'Benefits of eating seasonally and how it can save money and reduce environmental impact.',
                'url': 'https://example.com/seasonal-eating',
                'category': 'sustainability',
                'resource_type': 'guide'
            },
        ]
        
        for resource_data in resources:
            Resource.objects.get_or_create(
                title=resource_data['title'],
                defaults=resource_data
            )
        
        self.stdout.write(self.style.SUCCESS(f'Created {len(resources)} resources'))

