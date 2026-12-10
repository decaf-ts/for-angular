export function darkModeTemplate(template: string, title = 'Theme Colors'): { template: string } {
  return {
    template: `
      <div class="p-6 max-w-3xl mx-auto space-y-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 transition-colors duration-200">
        <div class="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">${title}</h3>
            <p class="text-xs text-gray-500 dark:text-gray-400">Toggle dark mode to observe palette adjustments across all variants</p>
          </div>
          <ngx-decaf-theme-toggle-button [borders]="true"></ngx-decaf-theme-toggle-button>
        </div>
        ${template}
      </div>
    `,
  };
}
