from rest_framework import serializers
from wagtail.api.v2.serializers import PageSerializer
from wagtail.api.v2.views import PagesAPIViewSet
from wagtail.api.v2.router import WagtailAPIRouter
from wagtail.images.api.v2.views import ImagesAPIViewSet
from wagtail.documents.api.v2.views import DocumentsAPIViewSet
from .models import HomePage, AboutPage, ContactPage, FAQPage, Testimonial


# Create the router
api_router = WagtailAPIRouter('wagtailapi')

# Register the API endpoints
api_router.register_endpoint('pages', PagesAPIViewSet)
api_router.register_endpoint('images', ImagesAPIViewSet)
api_router.register_endpoint('documents', DocumentsAPIViewSet)


# Define base fields for all page serializers
BASE_PAGE_FIELDS = ['id', 'title', 'slug', 'meta', 'last_published_at']

# Custom serializers for specific page types
class HomePageSerializer(PageSerializer):
    class Meta:
        model = HomePage
        fields = BASE_PAGE_FIELDS + [
            'hero_title', 'hero_subtitle', 'hero_cta_text', 'hero_cta_link',
            'how_it_works_title', 'how_it_works_steps'
        ]


class AboutPageSerializer(PageSerializer):
    class Meta:
        model = AboutPage
        fields = BASE_PAGE_FIELDS + [
            'hero_title', 'hero_subtitle', 'content', 'team_title', 'team_members'
        ]


class ContactPageSerializer(PageSerializer):
    class Meta:
        model = ContactPage
        fields = BASE_PAGE_FIELDS + [
            'hero_title', 'hero_subtitle', 'contact_info', 'form_title', 'form_subtitle',
            'address', 'phone', 'email', 'hours'
        ]


class FAQPageSerializer(PageSerializer):
    class Meta:
        model = FAQPage
        fields = BASE_PAGE_FIELDS + [
            'hero_title', 'hero_subtitle', 'faqs'
        ]


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = ['id', 'name', 'role', 'quote', 'image']
