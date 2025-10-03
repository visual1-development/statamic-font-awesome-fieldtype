<?php

namespace Visual1\FontAwesome;

use Visual1\FontAwesome\Tags\FontAwesome;
use Statamic\Providers\AddonServiceProvider;
use Visual1\FontAwesome\FontAwesomeFieldtype;

/**
 * Font Awesome Addon Service Provider
 *
 * Registers the Font Awesome fieldtype and its components with Statamic.
 * Handles fieldtype registration, tag registration, asset publishing,
 * and view namespace configuration.
 *
 * @package Visual1\FontAwesome
 * @author  Visual1
 * @version 1.0.0
 * @since   1.0.0
 */
class ServiceProvider extends AddonServiceProvider
{
    /**
     * Register fieldtypes provided by this addon
     */
    protected $fieldtypes = [
        FontAwesomeFieldtype::class,
    ];

    /**
     * Register Antlers tags provided by this addon
     */
    protected $tags = [
        FontAwesome::class,
    ];

    /**
     * Register JavaScript files for the Control Panel
     */
    protected $scripts = [
        __DIR__.'/../resources/js/font-awesome-fieldtype.js',
    ];

    /**
     * Register CSS files for the Control Panel
     */
    protected $stylesheets = [
        __DIR__.'/../resources/css/font-awesome-fieldtype.css',
    ];

    /**
     * Register views provided by this addon
     */
    protected $viewNamespace = 'font-awesome';

    /**
     * Register the views directory
     */
    protected $views = __DIR__.'/../resources/views';

    /**
     * Boot the addon services and register configuration
     */
    public function bootAddon()
    {
        // Register fieldtypes and tags with Statamic
        $this->bootFieldtypes();
        $this->bootTags();

        // Publish configuration file for customization
        $this->publishes([
            __DIR__.'/../config/fontawesome.php' => config_path('fontawesome.php'),
        ], 'fontawesome-config');
    }

    /**
     * Register the service provider
     */
    public function register()
    {
        parent::register();
        
        // Merge package config
        $this->mergeConfigFrom(__DIR__.'/../config/fontawesome.php', 'fontawesome');
    }
}