import { generateRandomTheme } from './shared/theme-utils';

console.log('Testing theme generation...\n');

try {
  const theme = generateRandomTheme(
    "custom",
    "muted",
    "neutral",
    "monochromatic",
    "professional"
  );

  console.log('Theme object:', JSON.stringify(theme, null, 2));
  console.log('\nTheme keys:', Object.keys(theme));
  console.log('Theme.colors:', theme.colors);

} catch (error: any) {
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);
}
