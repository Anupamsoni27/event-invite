"""
Template Render Service

Merges event config with template HTML to produce final rendered page.
"""

from typing import Dict, Any, Optional
from jinja2 import (
    Environment,
    BaseLoader,
    Template as Jinja2Template,
    select_autoescape,
)
import re


class ConfigDictLoader(BaseLoader):
    """Custom Jinja2 loader that loads templates from strings."""

    def __init__(self, html_template: str):
        self.html_template = html_template

    def get_source(self, environment, template):
        return self.html_template, None, lambda: True


class TemplateRenderer:
    """Service to render event templates with config data."""

    def __init__(self):
        self.env = Environment(
            autoescape=select_autoescape(["html", "xml"]),
            trim_blocks=True,
            lstrip_blocks=True,
        )

    def render(
        self,
        html_template: str,
        css_styles: Optional[str],
        config: Dict[str, Any],
        defaults: Dict[str, Any],
    ) -> str:
        """
        Render a template with event configuration.

        Args:
            html_template: Jinja2 HTML template string
            css_styles: Optional CSS to inject
            config: Event-specific configuration
            defaults: Template default values

        Returns:
            Fully rendered HTML string
        """
        # Merge defaults with config (config takes precedence)
        context = {**defaults, **config}

        # Add CSS to context
        context["css_styles"] = css_styles or ""

        # Compile and render template
        template = self.env.from_string(html_template)
        rendered_html = template.render(**context)

        return rendered_html

    def render_preview(
        self,
        html_template: str,
        css_styles: Optional[str],
        config: Dict[str, Any],
        defaults: Dict[str, Any],
    ) -> str:
        """
        Render a preview with placeholder data for empty fields.
        """
        # Fill empty fields with placeholders
        preview_context = {**defaults, **config}

        # Add sample data for common empty fields
        placeholders = {
            "couple_name": "John & Jane",
            "event_date": "15th March 2026",
            "venue_name": "Grand Ballroom",
            "venue_address": "123 Wedding Lane, City",
            "primary_image": "https://placehold.co/600x400/gold/white?text=Your+Photo",
        }

        for key, value in placeholders.items():
            if key not in preview_context or not preview_context.get(key):
                preview_context[key] = value

        preview_context["css_styles"] = css_styles or ""
        preview_context["is_preview"] = True

        template = self.env.from_string(html_template)
        return template.render(**preview_context)


def extract_template_variables(html_template: str) -> list[str]:
    """
    Extract Jinja2 variable names from a template.

    Returns list of variable names used in the template.
    """
    # Match {{ variable }} patterns
    pattern = r"\{\{\s*(\w+)(?:\.\w+)*\s*\}\}"
    matches = re.findall(pattern, html_template)

    # Also match {% for x in items %} patterns
    for_pattern = r"\{%\s*for\s+\w+\s+in\s+(\w+)\s*%\}"
    for_matches = re.findall(for_pattern, html_template)

    # Also match {% if variable %} patterns
    if_pattern = r"\{%\s*if\s+(\w+)\s*%\}"
    if_matches = re.findall(if_pattern, html_template)

    all_vars = set(matches + for_matches + if_matches)

    # Remove common Jinja2 built-ins
    builtins = {"loop", "range", "true", "false", "none"}

    return sorted(all_vars - builtins)


# Singleton instance
renderer = TemplateRenderer()
