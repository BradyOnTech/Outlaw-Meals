from django.db import models
from wagtail.models import Page
from wagtail.fields import RichTextField, StreamField
from wagtail.admin.panels import FieldPanel, MultiFieldPanel, InlinePanel
from wagtail.images.blocks import ImageChooserBlock
from wagtail.blocks import CharBlock, TextBlock, RichTextBlock, StructBlock, ListBlock
from wagtail.snippets.models import register_snippet


class HomePage(Page):
    """Home page model for Outlaw Meal Prep website"""
    hero_title = models.CharField(max_length=200, default="Outlaw Meal Prep")
    hero_subtitle = models.CharField(
        max_length=500, 
        default="Delicious, nutritious meals delivered to your door in Scottsdale, Arizona"
    )
    hero_image = models.ForeignKey(
        'wagtailimages.Image',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='+'
    )
    hero_cta_text = models.CharField(max_length=50, default="Order Now")
    hero_cta_link = models.URLField(default="/meal-plans/")
    
    about_title = models.CharField(max_length=200, default="About Outlaw Meal Prep")
    about_text = RichTextField()
    
    featured_title = models.CharField(max_length=200, default="Featured Meals")
    
    how_it_works_title = models.CharField(max_length=200, default="How It Works")
    how_it_works_steps = StreamField([
        ('step', StructBlock([
            ('title', CharBlock()),
            ('description', TextBlock()),
            ('icon', CharBlock(help_text="Font Awesome icon class name")),
        ]))
    ], use_json_field=True)
    
    testimonials_title = models.CharField(max_length=200, default="What Our Customers Say")
    
    content_panels = Page.content_panels + [
        MultiFieldPanel([
            FieldPanel('hero_title'),
            FieldPanel('hero_subtitle'),
            FieldPanel('hero_image'),
            FieldPanel('hero_cta_text'),
            FieldPanel('hero_cta_link'),
        ], heading="Hero Section"),
        MultiFieldPanel([
            FieldPanel('about_title'),
            FieldPanel('about_text'),
        ], heading="About Section"),
        MultiFieldPanel([
            FieldPanel('featured_title'),
        ], heading="Featured Meals Section"),
        MultiFieldPanel([
            FieldPanel('how_it_works_title'),
            FieldPanel('how_it_works_steps'),
        ], heading="How It Works Section"),
        MultiFieldPanel([
            FieldPanel('testimonials_title'),
        ], heading="Testimonials Section"),
    ]
    
    def get_context(self, request):
        context = super().get_context(request)
        # Add extra context here if needed
        return context


class AboutPage(Page):
    """About page for Outlaw Meal Prep"""
    body = RichTextField()
    team_section_title = models.CharField(max_length=200, default="Our Team")
    mission_statement = models.TextField(blank=True)
    
    content_panels = Page.content_panels + [
        FieldPanel('body'),
        FieldPanel('team_section_title'),
        FieldPanel('mission_statement'),
    ]


class ContactPage(Page):
    """Contact page for Outlaw Meal Prep"""
    intro = RichTextField(blank=True)
    address = models.CharField(max_length=255)
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    business_hours = RichTextField(blank=True)
    map_location = models.CharField(max_length=500, blank=True, help_text="Google Maps embed code")
    
    content_panels = Page.content_panels + [
        FieldPanel('intro'),
        FieldPanel('address'),
        FieldPanel('phone'),
        FieldPanel('email'),
        FieldPanel('business_hours'),
        FieldPanel('map_location'),
    ]


class FAQPage(Page):
    """FAQ page for Outlaw Meal Prep"""
    intro = RichTextField(blank=True)
    faqs = StreamField([
        ('faq', StructBlock([
            ('question', CharBlock()),
            ('answer', RichTextBlock()),
        ]))
    ], use_json_field=True)
    
    content_panels = Page.content_panels + [
        FieldPanel('intro'),
        FieldPanel('faqs'),
    ]


@register_snippet
class Testimonial(models.Model):
    """Testimonial snippet for customer reviews"""
    name = models.CharField(max_length=100)
    quote = models.TextField()
    photo = models.ForeignKey(
        'wagtailimages.Image',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='+'
    )
    
    panels = [
        FieldPanel('name'),
        FieldPanel('quote'),
        FieldPanel('photo'),
    ]
    
    def __str__(self):
        return f"{self.name}'s Testimonial"
