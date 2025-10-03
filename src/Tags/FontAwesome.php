<?php

namespace Visual1\FontAwesome\Tags;

use Statamic\Tags\Tags;

/**
 * Font Awesome Antlers Tags
 * 
 * Provides template tags for rendering Font Awesome icons in Antlers templates.
 * This class offers multiple ways to output icons with various customization options.
 * 
 * Usage Examples:
 * Basic icon rendering:
 * {{ font_awesome:icon field="my_icon_field" }}
 * 
 * With additional styling:
 * {{ font_awesome:icon field="my_icon_field" size="2x" color="blue" class="my-custom-class" }}
 * 
 * Direct icon specification:
 * {{ font_awesome:icon icon="fas fa-home" size="lg" }}
 * 
 * Get just the CSS class:
 * {{ font_awesome:class field="my_icon_field" }}
 * 
 * @package Visual1\FontAwesome\Tags
 * @author  Visual1
 * @version 1.0.0
 */
class FontAwesome extends Tags
{
    /**
     * The tag handle used in Antlers templates
     * This allows usage like: {{ font_awesome:icon }}
     * 
     * @var string
     */
    protected static $handle = 'font_awesome';

    /**
     * Render a complete Font Awesome icon element
     * 
     * This is the main method for rendering Font Awesome icons. It accepts
     * various parameters for customization and returns a complete HTML <i> element.
     * 
     * Parameters:
     * - field: Field name containing the icon value
     * - icon: Direct icon class specification
     * - class: Additional CSS classes
     * - size: Font Awesome size (xs, sm, lg, 1x, 2x, 3x, etc.)
     * - color: Color class or hex color value
     * - style: Inline style overrides
     * 
     * @return string HTML icon element
     */
    public function icon()
    {
        // Get parameters from the tag
        $field = $this->params->get('field');
        $icon = $this->params->get('icon');
        $class = $this->params->get('class', '');
        $size = $this->params->get('size');
        $color = $this->params->get('color');
        $style = $this->params->get('style');
        
        // Resolve icon value from field or direct parameter
        if ($field && $this->context->has($field)) {
            $iconValue = $this->context->get($field);
            
            // Handle augmented field data (array format)
            if (is_array($iconValue)) {
                $icon = $iconValue['icon'] ?? $iconValue['class'] ?? $iconValue['value'] ?? null;
            } else {
                // Handle simple string format
                $icon = $iconValue;
            }
        }
        
        // Return empty string if no icon is specified
        if (empty($icon)) {
            return '';
        }
        
        // Build CSS classes array
        $classes = [$icon];

        // Add custom CSS classes if provided
        if ($class) {
            $classes[] = $class;
        }

        // Add Font Awesome size classes
        if ($size) {
            $classes[] = "fa-{$size}";
        }

        // Add color classes (for utility frameworks like Tailwind)
        if ($color && !str_contains($color, '#')) {
            $classes[] = "text-{$color}";
        }

        // Combine all classes
        $classString = implode(' ', array_filter($classes));
        
        // Build inline styles
        $styles = [];
        
        // Handle hex color values
        if ($color && str_contains($color, '#')) {
            $styles[] = "color: {$color}";
        }

        // Add any additional inline styles
        if ($style) {
            $styles[] = $style;
        }

        // Create style attribute if we have styles
        $styleString = !empty($styles) ? ' style="' . implode('; ', $styles) . '"' : '';

        // Return the complete HTML element
        return "<i class=\"{$classString}\"{$styleString}></i>";
    }
    
    /**
     * Default tag method - alias for icon()
     *
     * This allows usage like: {{ font_awesome }} or {{ font_awesome field="my_field" }}
     *
     * @return string HTML icon element
     */
    public function index()
    {
        return $this->icon();
    }
    
    /**
     * Render method - another alias for icon()
     * 
     * This allows usage like: {{ font_awesome:render field="my_field" }}
     * 
     * @return string HTML icon element
     */
    public function render()
    {
        return $this->icon();
    }
    
    /**
     * Get just the CSS class string
     * 
     * This method returns only the CSS class without HTML wrapper,
     * useful for custom implementations or complex layouts.
     * 
     * Usage: {{ font_awesome:class field="my_icon_field" }}
     * Output: "fas fa-home"
     * 
     * @return string CSS class string
     */
    public function class()
    {
        $field = $this->params->get('field');
        
        // Get icon value from the specified field
        if ($field && $this->context->has($field)) {
            $iconValue = $this->context->get($field);
            
            // Handle augmented field data (array format)
            if (is_array($iconValue)) {
                return $iconValue['value'] ?? $iconValue['class'] ?? '';
            }
            
            // Return simple string value
            return $iconValue;
        }
        
        return '';
    }
    
    /**
     * Get just the style prefix (fas, far, fab, etc.)
     * 
     * This method extracts and returns only the Font Awesome style prefix
     * from the complete icon class.
     * 
     * Usage: {{ font_awesome:style field="my_icon_field" }}
     * Output: "fas" (for "fas fa-home")
     * 
     * @return string Style prefix
     */
    public function style()
    {
        $field = $this->params->get('field');
        
        // Get icon value from the specified field
        if ($field && $this->context->has($field)) {
            $iconValue = $this->context->get($field);
            
            // Handle augmented field data (array format)
            if (is_array($iconValue)) {
                $fullClass = $iconValue['value'] ?? $iconValue['class'] ?? '';
                $parts = explode(' ', $fullClass);
                return $parts[0] ?? '';
            } else {
                // Handle simple string format
                $parts = explode(' ', $iconValue);
                return $parts[0] ?? '';
            }
        }
        
        return '';
    }
    
    /**
     * Get just the icon name without prefix
     * 
     * This method extracts the icon name part from the complete class,
     * removing both the style prefix and the "fa-" prefix.
     * 
     * Usage: {{ font_awesome:name field="my_icon_field" }}
     * Output: "home" (for "fas fa-home")
     * 
     * @return string Icon name without prefixes
     */
    public function name()
    {
        $field = $this->params->get('field');
        
        // Get icon value from the specified field
        if ($field && $this->context->has($field)) {
            $iconValue = $this->context->get($field);
            
            // Handle augmented field data (array format)
            if (is_array($iconValue)) {
                $fullClass = $iconValue['value'] ?? $iconValue['class'] ?? '';
                $parts = explode(' ', $fullClass);
                return isset($parts[1]) ? str_replace('fa-', '', $parts[1]) : '';
            } else {
                // Handle simple string format
                $parts = explode(' ', $iconValue);
                return isset($parts[1]) ? str_replace('fa-', '', $parts[1]) : '';
            }
        }
        
        return '';
    }

    /**
     * Check if an icon field has a value
     * 
     * This method can be used for conditional rendering in templates.
     * 
     * Usage: {{ if {font_awesome:exists field="my_icon_field"} }}...{{ /if }}
     * 
     * @return bool Whether the icon field has a value
     */
    public function exists()
    {
        $field = $this->params->get('field');
        
        if ($field && $this->context->has($field)) {
            $iconValue = $this->context->get($field);
            return !empty($iconValue);
        }
        
        return false;
    }

    /**
     * Get icon data as JSON for JavaScript usage
     * 
     * This method returns the icon data as a JSON object, useful for
     * JavaScript applications or AJAX requests.
     * 
     * Usage: {{ font_awesome:json field="my_icon_field" }}
     * 
     * @return string JSON representation of icon data
     */
    public function json()
    {
        $field = $this->params->get('field');
        
        if ($field && $this->context->has($field)) {
            $iconValue = $this->context->get($field);
            
            // If already an array (augmented data), return as JSON
            if (is_array($iconValue)) {
                return json_encode($iconValue);
            }
            
            // Convert simple string to structured data
            if (is_string($iconValue) && !empty($iconValue)) {
                $parts = explode(' ', $iconValue);
                $style = $parts[0] ?? 'fas';
                $icon = $parts[1] ?? $iconValue;
                
                $data = [
                    'value' => $iconValue,
                    'style' => $style,
                    'icon' => $icon,
                    'name' => str_replace('fa-', '', $icon)
                ];
                
                return json_encode($data);
            }
        }
        
        return json_encode(null);
    }
}