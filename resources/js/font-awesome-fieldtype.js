/**
 * Font Awesome Fieldtype for Statamic
 * Icon picker with search-based lazy loading and Pro API support
 *
 * @package Visual1\FontAwesome
 * @author  Visual1
 * @version 1.0.0
 */

const FontAwesomeFieldtype = {
    mixins: [Fieldtype],

    template: `
        <div class="font-awesome-fieldtype">
            <v-select
                ref="input"
                :value="selectedOption"
                :options="filteredOptions"
                :searchable="true"
                :clearable="true"
                :placeholder="placeholder"
                :disabled="config.disabled || isReadOnly"
                :loading="loading"
                append-to-body
                @input="updateValue"
                @search="onSearch"
                @focus="$emit('focus')"
                @blur="$emit('blur')"
                @open="onOpen"
            >
                <template #list-header>
                    <div class="sticky top-0 z-10 bg-white dark:bg-dark-800 p-3 border-b border-gray-200 dark:border-dark-900">
                        <div class="flex items-center justify-between">
                            <div class="text-xs text-gray-600 dark:text-dark-150 flex items-center gap-2">
                                <span>{{ resultCount }} result{{ resultCount === 1 ? '' : 's' }}</span>
                                <span v-if="config.hide_unavailable !== false" class="text-gray-500 dark:text-dark-200">(filtered)</span>
                                <div v-if="isSearchLoading" class="flex items-center gap-1 text-blue-600 dark:text-dark-blue-100">
                                    <div class="w-3 h-3 border border-blue-600 dark:border-dark-blue-100 border-t-transparent rounded-full animate-spin"></div>
                                    <span>searching...</span>
                                </div>
                            </div>
                            <div class="flex items-center gap-2">
                                <button @click="refreshIcons" class="p-1 text-gray-500 dark:text-dark-150 hover:text-gray-700 dark:hover:text-dark-100" title="Refresh">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                                    </svg>
                                </button>
                                <span v-for="style in availableStyles" :key="style"
                                    class="px-2 py-1 text-xs rounded-full border cursor-pointer transition-colors"
                                    :class="activeStyles.has(style) ? 'bg-blue-600 dark:bg-dark-blue-100 text-white dark:text-dark-950 border-blue-600 dark:border-dark-blue-100' : 'bg-gray-100 dark:bg-dark-600 text-gray-700 dark:text-dark-150 border-gray-300 dark:border-dark-300'"
                                    @click="toggleStyle(style)">
                                    {{ style }}
                                </span>
                            </div>
                        </div>
                        <div v-if="apiSource" class="text-xs text-gray-500 dark:text-dark-200 mt-2">{{ apiSource }}</div>
                    </div>
                </template>

                <template #option="option">
                    <div class="flex items-center py-2">
                        <div class="w-5 h-5 flex items-center justify-center mr-3">
                            <i v-if="showPreview && isIconAvailable(option.value)" :class="option.value" class="text-sm"></i>
                            <span v-else class="text-xs text-red-500">❌</span>
                        </div>
                        <span class="flex-1" v-html="highlight(option.label)"></span>
                        <span class="text-xs text-gray-500 dark:text-dark-200">{{ option.value }}</span>
                    </div>
                </template>

                <template #selected-option="{ label, value }">
                    <div class="flex items-center">
                        <i v-if="showPreview && isIconAvailable(value)" :class="value" class="mr-2 text-gray-700 dark:text-gray-400"></i>
                        <span class="mr-1 text-red-500 dark:text-red-400" v-else>❌</span>
                        <span>{{ label }}</span>
                    </div>
                </template>

                <template #no-options>
                    <div class="p-3 text-sm text-gray-600 dark:text-dark-150 text-center">
                        <span v-if="isSearchLoading">Searching...</span>
                        <span v-else-if="searchTerm && searchTerm.length >= 3">No icons found</span>
                        <span v-else-if="searchTerm">Type 3+ characters to search</span>
                        <span v-else>Popular icons shown. Type 3+ characters to search all.</span>
                    </div>
                </template>
            </v-select>


            <!-- Preview Area -->
            <div v-if="currentIconClass && showPreview" class="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300">Icon Preview</h4>
                    <span v-if="apiSource" class="text-xs text-gray-500 dark:text-gray-400">{{ apiSource }}</span>
                </div>

                <!-- Icon Sizes -->
                <div class="flex items-end gap-6 mb-4">
                    <div class="flex flex-col items-center" style="width: 80px;">
                        <i :class="currentIconClass + ' fa-fw'" class="mb-2" :style="{ color: currentColor, fontSize: '20px' }"></i>
                        <div class="text-xs text-gray-500 dark:text-gray-400">Normal</div>
                    </div>
                    <div class="flex flex-col items-center" style="width: 90px;">
                        <i :class="currentIconClass + ' fa-fw'" class="mb-2" :style="{ color: currentColor, fontSize: '28px' }"></i>
                        <div class="text-xs text-gray-500 dark:text-gray-400">Large</div>
                    </div>
                    <div class="flex flex-col items-center" style="width: 100px;">
                        <i :class="currentIconClass + ' fa-fw'" class="mb-2" :style="{ color: currentColor, fontSize: '36px' }"></i>
                        <div class="text-xs text-gray-500 dark:text-gray-400">Extra Large</div>
                    </div>
                    <div class="flex flex-col items-center" style="width: 120px;">
                        <i :class="currentIconClass + ' fa-fw'" class="mb-2" :style="{ color: currentColor, fontSize: '52px' }"></i>
                        <div class="text-xs text-gray-500 dark:text-gray-400">Huge</div>
                    </div>
                </div>

                <!-- Color and Size Controls -->
                <div class="mb-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 dark:text-dark-150 mb-2">Icon Color</label>
                            <div class="flex items-center gap-3">
                                <input type="color" v-model="iconColor" @input="updateColorSize" class="w-8 h-8 rounded border border-gray-300 dark:border-dark-900 cursor-pointer">
                                <span class="text-xs text-gray-500 dark:text-dark-200 font-mono">{{ iconColor }}</span>
                                <button @click="resetColor" class="text-xs text-blue-600 dark:text-dark-blue-100 hover:text-blue-800 dark:hover:text-dark-100">Reset</button>
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-600 dark:text-dark-150 mb-2">Icon Size</label>
                            <select v-model="iconSize" @change="updateColorSize" class="w-full border border-gray-300 dark:border-dark-900 bg-white dark:bg-dark-700 text-gray-900 dark:text-dark-100 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 dark:focus:ring-dark-blue-100 focus:border-blue-500 dark:focus:border-dark-blue-100">
                                <option value="">Default</option>
                                <option value="xs">Extra Small (xs)</option>
                                <option value="sm">Small (sm)</option>
                                <option value="lg">Large (lg)</option>
                                <option value="xl">Extra Large (xl)</option>
                                <option value="2x">2x Size</option>
                                <option value="3x">3x Size</option>
                                <option value="4x">4x Size</option>
                                <option value="5x">5x Size</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Code Examples -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div v-for="(code, label) in codeExamples" :key="label">
                        <label class="block text-xs font-medium text-gray-600 dark:text-dark-150 mb-1">{{ label }}</label>
                        <div class="flex items-stretch gap-2">
                            <div class="flex-1 p-3 bg-white dark:bg-dark-950 border border-gray-200 dark:border-dark-900 rounded font-mono text-sm text-gray-900 dark:text-dark-blue-100">{{ code }}</div>
                            <button @click="copyToClipboard(code)" class="px-3 py-2 bg-white dark:bg-dark-950 hover:bg-gray-50 dark:hover:bg-dark-900 border border-gray-200 dark:border-dark-900 rounded text-gray-600 dark:text-dark-blue-100 hover:text-gray-800 dark:hover:text-dark-100 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,

    data() {
        return {
            searchTerm: "",
            loading: false,
            isSearchLoading: false,
            iconsLoaded: false,
            previewColor: "#ffffff",
            iconData: [],
            iconCache: null,
            cacheExpiry: null,
            searchCache: new Map(),
            searchCacheExpiry: new Map(),
            statusCache: new Map(),
            styleSupport: new Map(),
            apiSource: "",
            popularIcons: ["home", "user", "users", "heart", "star", "check", "times", "plus", "minus", "search", "envelope", "phone", "cog", "bars", "edit", "trash-can", "download", "upload", "copy", "image", "video", "music", "calendar-days", "clock", "location-dot", "globe", "shield-halved", "key", "bell"],
            resultCount: 0,
            activeStyles: new Set(this.config?.icon_styles || ["solid"]),
            searchTimer: null,
            iconColor: "#6B7280",
            iconSize: "",
        };
    },

    async created() {
        await this.loadPopularIcons();
        // Initialize color and size from existing value
        this.initializeFromValue();
    },

    computed: {
        hasProAccess() {
            return !!this.meta?.fa_api_token;
        },

        availableStyles() {
            return this.hasProAccess
                ? ["solid", "regular", "light", "thin", "duotone", "brands"]
                : ["solid", "regular", "brands"];
        },

        selectedOption() {
            const iconClass = this.currentIconClass;
            if (!iconClass) return null;
            const option = this.allOptions.find(opt => opt.value === iconClass);
            return option || { value: iconClass, label: this.getIconName(iconClass) };
        },

        currentIconClass() {
            if (!this.value) return null;
            return typeof this.value === 'string' ? this.value : this.value.icon;
        },

        currentColor() {
            if (typeof this.value === 'object' && this.value.color) {
                return this.value.color;
            }
            return this.iconColor;
        },

        currentSize() {
            if (typeof this.value === 'object' && this.value.size) {
                return this.value.size;
            }
            return this.iconSize;
        },

        allOptions() {
            if (!this.iconData?.length) return [];
            const options = [];
            const styles = Array.from(this.activeStyles);

            this.iconData.forEach(icon => {
                styles.forEach(style => {
                    if (icon.styles?.includes(style)) {
                        const stylePrefix = this.getStylePrefix(style);
                        const value = `${stylePrefix} fa-${icon.id}`;
                        const label = this.formatLabel(icon.id, style);
                        options.push({ value, label, iconName: icon.id, style });
                    }
                });
            });

            return options;
        },

        filteredOptions() {
            let filtered = this.searchTerm ? this.filterBySearch() : this.getDefaultOptions();
            if (this.config.hide_unavailable !== false) {
                filtered = filtered.filter(option => this.isIconAvailable(option.value));
            }
            this.resultCount = filtered.length;
            return filtered.slice(0, 50);
        },

        showPreview() {
            return this.config.show_preview !== false;
        },

        placeholder() {
            return this.config.placeholder || "Search Font Awesome icons...";
        },

        codeExamples() {
            if (!this.currentIconClass) return {};

            const fieldName = this.handle; // Use the actual field name from the handle prop
            const hasColorSize = this.iconColor !== "#6B7280" || this.iconSize;

            // Always show the conditional syntax for recommended usage
            return {
                'Recommended Usage': `{{ if ${fieldName}.icon }}{{ font_awesome:icon icon="{${fieldName}.icon}" color="{${fieldName}.color}" size="{${fieldName}.size}" }}{{ else }}{{ font_awesome:icon field="${fieldName}" }}{{ /if }}`,
                'CSS Class Only': this.currentIconClass,
                'Direct HTML': hasColorSize
                    ? `<i class="${this.currentIconClass}" style="color: ${this.iconColor}${this.iconSize ? `; font-size: var(--fa-size-${this.iconSize}, inherit)` : ''}"></i>`
                    : `<i class="${this.currentIconClass}"></i>`
            };
        }
    },

    methods: {
        // Icon availability checking
        isIconAvailable(iconValue) {
            if (!iconValue?.includes("fa-")) return false;
            if (this.statusCache.has(iconValue)) return this.statusCache.get(iconValue);

            const [stylePrefix, iconName] = iconValue.split(" ");
            const iconId = iconName ? iconName.replace("fa-", "") : "";
            const isBrandIcon = stylePrefix === "fab";

            // For Pro users, all brand icons from API are valid
            // For Free users, only check against known working brands
            const validBrandIcons = ["facebook", "twitter", "instagram", "youtube", "linkedin", "github", "google", "apple", "microsoft", "amazon", "discord", "slack", "telegram", "whatsapp", "snapchat", "tiktok", "pinterest"];
            if (isBrandIcon && !this.hasProAccess && !validBrandIcons.includes(iconId)) {
                this.statusCache.set(iconValue, false);
                return false;
            }

            const isProStyle = ["fal", "fat", "fad"].includes(stylePrefix);
            let available = true;

            if (isProStyle && !this.hasProAccess) {
                available = false;
            } else if (!this.hasProAccess) {
                // For free users, filter out regular icons that are Pro-only in FA 6.x
                if (stylePrefix === "far") {
                    const proOnlyRegularIcons = ["home", "user", "users", "cog", "bars", "edit", "trash-can", "download", "upload", "video", "music", "location-dot", "globe", "shield-halved", "key", "bell", "phone", "search", "plus", "minus", "times", "check"];
                    if (proOnlyRegularIcons.includes(iconId)) {
                        available = false;
                    }
                }

                if (available) {
                    available = this.isStyleSupported(stylePrefix);
                }
            }

            this.statusCache.set(iconValue, available);
            return available;
        },

        isStyleSupported(stylePrefix) {
            if (this.hasProAccess) return true;
            if (this.styleSupport.has(stylePrefix)) return this.styleSupport.get(stylePrefix);

            const testEl = document.createElement("i");
            testEl.className = `${stylePrefix} fa-home`;
            testEl.style.position = "absolute";
            testEl.style.left = "-9999px";
            testEl.style.visibility = "hidden";
            document.body.appendChild(testEl);

            const styles = getComputedStyle(testEl);
            const hasFont = styles.fontFamily?.includes("Font Awesome");
            const content = styles.content;
            const hasValidContent = content && content !== "none" && content !== '""' &&
                                   content !== '"\\f2ed"' && !content.includes("\\f2ed");

            document.body.removeChild(testEl);

            const result = hasFont && hasValidContent;
            this.styleSupport.set(stylePrefix, result);
            return result;
        },

        // Search functionality
        onSearch(query) {
            clearTimeout(this.searchTimer);
            this.searchTimer = setTimeout(() => {
                this.searchTerm = query;
                if (query && query.trim().length >= 3) {
                    this.loadIconsForSearch(query.trim());
                }
            }, 300);
        },

        filterBySearch() {
            const search = this.searchTerm.toLowerCase().trim();
            return this.allOptions
                .filter(option =>
                    option.iconName.includes(search) ||
                    option.label.toLowerCase().includes(search)
                )
                .sort((a, b) => {
                    const aExact = a.iconName === search ? 100 : 0;
                    const bExact = b.iconName === search ? 100 : 0;
                    return bExact - aExact;
                });
        },

        getDefaultOptions() {
            const popularSet = new Set(this.popularIcons);
            const popular = this.allOptions.filter(opt => popularSet.has(opt.iconName));
            const others = this.allOptions.filter(opt => !popularSet.has(opt.iconName));
            return [...popular, ...others];
        },

        // Style management
        toggleStyle(style) {
            if (this.activeStyles.has(style)) {
                this.activeStyles.delete(style);
            } else {
                this.activeStyles.add(style);
            }
        },

        // Data loading
        onOpen() {
            if (!this.iconsLoaded) {
                this.loadPopularIcons();
                this.iconsLoaded = true;
            }
        },

        async loadPopularIcons() {
            // First try to get popular icons from API data
            if (this.iconCache && this.iconCache.length > 0) {
                // Use cached API data to find popular icons
                this.iconData = this.getPopularFromCache();
            } else {
                // Use hardcoded popular icons with validation
                this.iconData = this.getHardcodedPopularWithValidation();

                // Load Kit CSS for better icon rendering if available
                this.loadFontAwesome();
            }
        },

        getPopularFromCache() {
            // Get most common/popular icons from actual API data
            // Include brand icons for comprehensive coverage
            const popularNames = [
                ...this.popularIcons,
                "facebook",
                "twitter",
                "instagram",
                "youtube",
                "linkedin",
                "github",
            ];

            const popularIcons = [];

            // Find icons that actually exist in the API data
            popularNames.forEach((name) => {
                const foundIcons = this.iconCache.filter(
                    (icon) => icon.id === name,
                );
                if (foundIcons.length > 0) {
                    // Group by icon name and collect all available styles
                    const styles = [
                        ...new Set(
                            foundIcons.map((icon) => icon.styles).flat(),
                        ),
                    ];
                    popularIcons.push({
                        id: name,
                        styles: styles,
                        label: this.formatIconName(name),
                        search: [name],
                        unicode: null,
                    });
                }
            });

            return popularIcons;
        },

        getHardcodedPopularWithValidation() {
            // Fallback method - use hardcoded list but validate styles exist
            return this.popularIcons.map((name) => ({
                id: name,
                styles: this.hasProAccess
                    ? ["solid", "regular", "light", "thin", "duotone"]
                    : ["solid", "regular"],
                label: this.formatIconName(name),
                search: [name],
                unicode: null,
            }));
        },

        loadFontAwesome() {
            const kitId = this.meta?.fa_kit_id;
            if (this.hasProAccess && kitId) {
                const script = document.createElement("script");
                script.src = `https://kit.fontawesome.com/${kitId}.js`;
                script.crossOrigin = "anonymous";
                document.head.appendChild(script);
            }
        },

        async loadIconsForSearch(searchQuery) {
            const cacheKey = searchQuery.toLowerCase();
            if (this.searchCache.has(cacheKey)) {
                const cachedExpiry = this.searchCacheExpiry.get(cacheKey);
                if (Date.now() < cachedExpiry) {
                    this.mergeSearchResults(this.searchCache.get(cacheKey));
                    return;
                }
            }

            if (this.isSearchLoading) return;
            this.isSearchLoading = true;

            try {
                const apiToken = this.meta?.fa_api_token;
                let searchResults = [];

                if (apiToken) {
                    searchResults = await this.searchProAPI(apiToken, searchQuery);
                } else {
                    searchResults = await this.searchFreeAPI(searchQuery);
                }

                this.searchCache.set(cacheKey, searchResults);
                this.searchCacheExpiry.set(cacheKey, Date.now() + 10 * 60 * 1000);
                this.mergeSearchResults(searchResults);
            } catch (error) {
                // Silent fail - show popular icons only
            } finally {
                this.isSearchLoading = false;
            }
        },

        async searchProAPI(token, query) {
            if (!this.iconCache || !this.isCacheValid()) {
                await this.loadProAPIFull(token);
            }

            const searchLower = query.toLowerCase();
            return this.iconCache
                .filter(icon => icon.id.includes(searchLower) || icon.label.toLowerCase().includes(searchLower))
                .slice(0, 100);
        },

        async loadProAPIFull(token) {
            const response = await fetch("https://api.fontawesome.com/token", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
            });

            if (!response.ok) throw new Error("Token exchange failed");
            const { access_token } = await response.json();

            const iconsResponse = await fetch("https://api.fontawesome.com", {
                method: "POST",
                headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
                body: JSON.stringify({
                    query: `query { release(version: "6.x") { icons { id label styles unicode } } }`
                })
            });

            const data = await iconsResponse.json();
            const allIcons = data.data.release.icons.map(icon => ({
                id: icon.id,
                styles: icon.styles,
                label: icon.label || this.formatIconName(icon.id),
                search: [icon.id, icon.label || ""]
            }));

            this.cacheIcons(allIcons, "Font Awesome Pro API");
        },

        async searchFreeAPI(query) {
            if (!this.iconCache || !this.isCacheValid()) {
                const response = await fetch("https://raw.githubusercontent.com/FortAwesome/Font-Awesome/6.x/metadata/icons.json");
                if (!response.ok) throw new Error("Free API failed");

                const data = await response.json();
                const allIcons = Object.entries(data).map(([id, icon]) => ({
                    id,
                    styles: icon.styles,
                    label: icon.label || this.formatIconName(id),
                    search: icon.search?.terms || []
                }));

                this.cacheIcons(allIcons, "Font Awesome Free API");
            }

            const searchLower = query.toLowerCase();
            return this.iconCache
                .filter(icon => icon.id.includes(searchLower) || icon.label.toLowerCase().includes(searchLower))
                .slice(0, 100);
        },

        cacheIcons(icons, source) {
            this.iconCache = icons;
            this.cacheExpiry = Date.now() + 30 * 60 * 1000;
            this.apiSource = source;
        },

        isCacheValid() {
            return this.iconCache && this.cacheExpiry && Date.now() < this.cacheExpiry;
        },

        mergeSearchResults(searchResults) {
            const existingIds = new Set(this.iconData.map(icon => icon.id));
            const newIcons = searchResults.filter(icon => !existingIds.has(icon.id));
            if (newIcons.length > 0) {
                this.iconData = [...this.iconData, ...newIcons];
            }
        },

        // Utility methods
        getStylePrefix(style) {
            const prefixes = { solid: "fas", regular: "far", light: "fal", thin: "fat", duotone: "fad", brands: "fab" };
            return prefixes[style] || "fas";
        },

        formatLabel(iconName, style) {
            const name = this.formatIconName(iconName);
            const styleLabels = { solid: "Solid", regular: "Regular", light: "Light", thin: "Thin", duotone: "Duotone", brands: "Brand" };
            return `${name} (${styleLabels[style] || style})`;
        },

        formatIconName(name) {
            return name.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());
        },

        getIconName(value) {
            if (!value || typeof value !== 'string') return "";
            const parts = value.split(" fa-");
            return parts[1] ? this.formatIconName(parts[1]) : value;
        },

        highlight(text) {
            if (!this.searchTerm) return text;
            const regex = new RegExp(`(${this.searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
            return text.replace(regex, "<mark>$1</mark>");
        },

        updateValue(option) {
            const iconClass = option ? option.value : null;

            if (!iconClass) {
                this.update(null);
                return;
            }

            // If we have color/size settings, preserve them with the new icon
            if (this.iconColor !== "#6B7280" || this.iconSize) {
                const value = {
                    icon: iconClass,
                    color: this.iconColor,
                    size: this.iconSize
                };
                this.update(value);
            } else {
                // Store as simple string for backwards compatibility
                this.update(iconClass);
            }
        },

        updateColorSize() {
            // Only update if we have an icon selected
            if (!this.currentIconClass) return;

            // Create value object with icon, color, and size
            const value = {
                icon: this.currentIconClass,
                color: this.iconColor,
                size: this.iconSize
            };
            this.update(value);
        },

        focus() {
            this.$refs.input?.focus();
        },

        resetColor() {
            this.iconColor = "#6B7280";
            this.updateColorSize();
        },

        initializeFromValue() {
            if (typeof this.value === 'object' && this.value) {
                this.iconColor = this.value.color || "#6B7280";
                this.iconSize = this.value.size || "";
            }
        },

        refreshIcons() {
            this.iconCache = null;
            this.cacheExpiry = null;
            this.iconsLoaded = false;
            this.statusCache.clear();
            this.styleSupport.clear();
            this.searchCache.clear();
            this.searchCacheExpiry.clear();
            this.loadPopularIcons();
            if (this.searchTerm && this.searchTerm.length >= 3) {
                this.loadIconsForSearch(this.searchTerm);
            }
        },

        async copyToClipboard(text, successMessage = "Copied!") {
            try {
                await navigator.clipboard.writeText(text);
                this.$toast.success(successMessage);
            } catch (err) {
                const textArea = document.createElement("textarea");
                textArea.value = text;
                textArea.style.position = "fixed";
                textArea.style.left = "-999999px";
                document.body.appendChild(textArea);
                textArea.select();
                try {
                    document.execCommand("copy");
                    this.$toast.success(successMessage);
                } catch (err) {
                    this.$toast.error("Copy failed");
                }
                document.body.removeChild(textArea);
            }
        }
    }
};

Statamic.$components.register("font_awesome-fieldtype", FontAwesomeFieldtype);