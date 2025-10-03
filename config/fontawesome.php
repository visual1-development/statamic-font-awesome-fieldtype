<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Font Awesome Pro API Token
    |--------------------------------------------------------------------------
    |
    | Your Font Awesome Pro API token for accessing Pro icons and metadata.
    | Get your token from https://fontawesome.com/account
    |
    | Add FONTAWESOME_API_TOKEN=your-token-here to your .env file
    |
    */
    'api_token' => env('FONTAWESOME_API_TOKEN'),

    /*
    |--------------------------------------------------------------------------
    | Font Awesome Kit ID (Optional)
    |--------------------------------------------------------------------------
    |
    | Your Font Awesome Kit ID for loading CSS/JS assets.
    | Get your Kit ID from https://fontawesome.com/kits
    | 
    | Add FONTAWESOME_KIT_ID=your-kit-id to your .env file
    | If not provided, will use Pro CSS CDN as fallback
    |
    */
    'kit_id' => env('FONTAWESOME_KIT_ID'),

];