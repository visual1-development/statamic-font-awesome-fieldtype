<?php

namespace Visual1\FontAwesome;

use Statamic\Fields\Fieldtype;

/**
 * Font Awesome Icon Fieldtype
 *
 * Fieldtype for selecting Font Awesome icons with:
 * - Searchable icon interface with live preview
 * - Color picker with real-time preview
 * - Size selection (xs, sm, lg, xl, 1x-5x)
 * - Support for Font Awesome Free and Pro
 * - Compatible with blueprints, fieldsets, and replicators
 *
 * @package Visual1\FontAwesome
 * @author  Visual1
 * @version 1.0.0
 * @since   1.0.0
 */
class FontAwesomeFieldtype extends Fieldtype
{
    /**
     * The fieldtype handle
     */
    protected static $handle = 'font_awesome';
    
    /**
     * The fieldtype icon
     */
    protected $icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path fill="currentColor" d="M64 32h128c53 0 96 43 96 96c0 29.4-13.3 55.7-34.1 73.1L307.4 244c6.6 5.9 10.6 14.4 10.6 23.8c0 17.7-14.3 32-32 32H160v96c0 17.7-14.3 32-32 32s-32-14.3-32-32V300H64c-17.7 0-32-14.3-32-32s14.3-32 32-32h32V140H64c-17.7 0-32-14.3-32-32s14.3-32 32-32zm96 108V96H128v44h32zm0 64v-20H128v20h32z"/></svg>';

    /**
     * The fieldtype title
     */
    protected static $title = 'Font Awesome Icon';

    /**
     * The fieldtype categories
     */
    protected $categories = ['media'];

    /**
     * Keywords for searching
     */
    protected $keywords = ['icon', 'font awesome', 'fa', 'icons'];

    /**
     * Define configuration fields
     */
    protected function configFieldItems(): array
    {
        return [
            'icon_styles' => [
                'display' => 'Icon Styles',
                'instructions' => 'Select which Font Awesome icon styles to include. Light, Thin, and Duotone require Font Awesome Pro.',
                'type' => 'checkboxes',
                'default' => ['solid'],
                'options' => [
                    'solid' => 'Solid (fas) - Free',
                    'regular' => 'Regular (far) - Free',
                    'light' => 'Light (fal) - Pro only',
                    'thin' => 'Thin (fat) - Pro only',
                    'duotone' => 'Duotone (fad) - Pro only',
                    'brands' => 'Brands (fab) - Free'
                ]
            ],

            'show_preview' => [
                'display' => 'Show Icon Preview',
                'instructions' => 'Enable live icon preview in the dropdown and preview area',
                'type' => 'toggle',
                'default' => true
            ],

            'hide_unavailable' => [
                'display' => 'Hide Unavailable Icons',
                'instructions' => 'Hide icons that are not available in the current Font Awesome setup',
                'type' => 'toggle',
                'default' => true
            ],

            'placeholder' => [
                'display' => 'Placeholder Text',
                'instructions' => 'Custom placeholder text for the search field',
                'type' => 'text',
                'default' => 'Search Font Awesome icons...'
            ],
        ];
    }

    /**
     * Get meta data for the Vue component
     * Provides Pro API credentials to frontend
     */
    public function preload()
    {
        return [
            'fa_api_token' => config('fontawesome.api_token'),
            'fa_kit_id' => config('fontawesome.kit_id'),
        ];
    }

    /**
     * Augment the field data when retrieved
     *
     * Processes the field value and returns augmented data for template usage.
     * Handles both simple string values (backwards compatibility) and
     * object values with icon, color, and size properties.
     *
     * @param mixed $value The raw field value
     * @return mixed The augmented value ready for template usage
     */
    public function augment($value)
    {
        if (empty($value)) {
            return null;
        }

        // Handle simple string values (backwards compatibility)
        if (is_string($value)) {
            return $value;
        }

        // Handle object with icon/color/size data
        if (is_array($value) && isset($value['icon'])) {
            return [
                'class' => $value['icon'],
                'icon' => $value['icon'],
                'color' => $value['color'] ?? null,
                'size' => $value['size'] ?? null,
                'style_attribute' => $value['color'] ? "color: {$value['color']};" : '',
                'size_class' => $value['size'] ? "fa-{$value['size']}" : '',
            ];
        }

        return $value;
    }

    /**
     * Process the field data before storing
     * Store as simple string for direct template usage
     */
    public function process($data)
    {
        return $data ?: null;
    }

    /**
     * Prepare data for display in the form
     */
    public function preProcess($data)
    {
        return $data;
    }

    /**
     * Get the default value
     */
    public function defaultValue()
    {
        return null;
    }

    /**
     * Determine if the field has a value
     */
    public function hasValue($value)
    {
        return !empty($value);
    }
}