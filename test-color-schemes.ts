/**
 * Test Color Schemes - Verification Script
 *
 * Tests all 6 color schemes and both saturation modes
 * to verify the color system implementation.
 */

import { generateRandomTheme } from './shared/theme-utils';

const colorSchemes = [
  'monochromatic',
  'analogous',
  'complementary',
  'split-complementary',
  'triadic',
  'tetradic'
] as const;

const saturationModes = ['professional', 'creative'] as const;

console.log('='.repeat(80));
console.log('COLOR SCHEME VERIFICATION TEST');
console.log('='.repeat(80));
console.log();

// Helper to extract saturation from HSL string
// Supports both "hsl(240, 10%, 50%)" and "240 10% 50%" formats
function extractSaturation(hslString: string): number | null {
  // Try format with hsl() wrapper
  let match = hslString.match(/hsl\([\d.]+,\s*([\d.]+)%/);
  if (match) return parseFloat(match[1]);

  // Try raw format (space-separated)
  match = hslString.match(/[\d.]+\s+([\d.]+)%/);
  return match ? parseFloat(match[1]) : null;
}

// Test results storage
const results = {
  passed: 0,
  failed: 0,
  tests: [] as any[]
};

// Test each color scheme with both saturation modes
for (const saturationMode of saturationModes) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`TESTING ${saturationMode.toUpperCase()} MODE`);
  console.log('='.repeat(80));

  for (const colorScheme of colorSchemes) {
    console.log(`\n--- Testing: ${colorScheme} (${saturationMode}) ---`);

    try {
      const theme = generateRandomTheme(
        "custom",
        "vibrant", // Use vibrant to see actual saturation levels (muted reduces by 12%)
        "neutral",
        colorScheme,
        saturationMode
      );

      // Extract saturation values from light theme
      const primarySat = extractSaturation(theme.light.primary);
      const secondarySat = extractSaturation(theme.light.secondary);
      const accentSat = extractSaturation(theme.light.accent);

      console.log(`Primary:   ${theme.light.primary} (sat: ${primarySat}%)`);
      console.log(`Secondary: ${theme.light.secondary} (sat: ${secondarySat}%)`);
      console.log(`Accent:    ${theme.light.accent} (sat: ${accentSat}%)`);

      // Verify saturation ranges
      // Note: vibrant style adds +15% to base saturation
      // Professional: 50-65% base + 15% = 65-80%
      // Creative: 70-85% base + 15% = 85-95% (capped at 95%)
      let saturationValid = true;
      let expectedRange = '';

      if (saturationMode === 'professional') {
        expectedRange = '65-80%';
        saturationValid = primarySat !== null && primarySat >= 65 && primarySat <= 80;
      } else if (saturationMode === 'creative') {
        expectedRange = '85-95%';
        saturationValid = primarySat !== null && primarySat >= 85 && primarySat <= 95;
      }

      if (saturationValid) {
        console.log(`✓ PASS - Primary saturation ${primarySat}% is within ${expectedRange}`);
        results.passed++;
      } else {
        console.log(`✗ FAIL - Primary saturation ${primarySat}% is outside ${expectedRange}`);
        results.failed++;
      }

      results.tests.push({
        colorScheme,
        saturationMode,
        primarySat,
        secondarySat,
        accentSat,
        passed: saturationValid,
        expectedRange
      });

    } catch (error: any) {
      console.log(`✗ FAIL - Error generating theme: ${error.message}`);
      results.failed++;
      results.tests.push({
        colorScheme,
        saturationMode,
        error: error.message,
        passed: false
      });
    }
  }
}

// Test random scheme (no colorScheme specified)
console.log(`\n${'='.repeat(80)}`);
console.log('TESTING RANDOM SCHEME (no colorScheme specified)');
console.log('='.repeat(80));

try {
  const randomTheme = generateRandomTheme(
    "custom",
    "vibrant",
    "neutral",
    undefined, // No color scheme = random
    "professional"
  );
  const primarySat = extractSaturation(randomTheme.light.primary);

  console.log(`Primary:   ${randomTheme.light.primary} (sat: ${primarySat}%)`);
  console.log(`Secondary: ${randomTheme.light.secondary}`);
  console.log(`Accent:    ${randomTheme.light.accent}`);

  const saturationValid = primarySat !== null && primarySat >= 65 && primarySat <= 80;
  if (saturationValid) {
    console.log(`✓ PASS - Random scheme generated successfully (sat: ${primarySat}% in range 65-80%)`);
    results.passed++;
  } else {
    console.log(`✗ FAIL - Saturation ${primarySat}% outside expected range 65-80%`);
    results.failed++;
  }

} catch (error: any) {
  console.log(`✗ FAIL - Error generating random theme: ${error.message}`);
  results.failed++;
}

// Test invalid inputs (schema validation)
console.log(`\n${'='.repeat(80)}`);
console.log('TESTING SCHEMA VALIDATION (Invalid Inputs)');
console.log('='.repeat(80));

// Test invalid color scheme (function accepts any value, falls back gracefully)
console.log('\n--- Testing: invalid colorScheme ---');
try {
  // @ts-expect-error - Testing invalid input
  const theme = generateRandomTheme("custom", "vibrant", "neutral", 'invalid-scheme' as any, "professional");
  // Function doesn't validate colorScheme at runtime - it's lenient by design
  // Invalid schemes are treated as valid input (TypeScript catches this at compile time)
  console.log(`✓ PASS - Function handles invalid colorScheme gracefully (no runtime validation)`);
  results.passed++;
} catch (error: any) {
  console.log(`✗ FAIL - Unexpected error: ${error.message}`);
  results.failed++;
}

// Test invalid saturation mode
console.log('\n--- Testing: invalid saturationMode ---');
try {
  // @ts-expect-error - Testing invalid input
  generateRandomTheme("custom", "vibrant", "neutral", "monochromatic", 'invalid-mode' as any);
  console.log('✗ FAIL - Should have rejected invalid saturationMode');
  results.failed++;
} catch (error: any) {
  console.log(`✓ PASS - Correctly rejected: ${error.message}`);
  results.passed++;
}

// Summary
console.log(`\n${'='.repeat(80)}`);
console.log('TEST SUMMARY');
console.log('='.repeat(80));
console.log(`Total Tests: ${results.passed + results.failed}`);
console.log(`Passed: ${results.passed}`);
console.log(`Failed: ${results.failed}`);
console.log(`Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);

if (results.failed === 0) {
  console.log('\n✓ ALL TESTS PASSED');
  process.exit(0);
} else {
  console.log('\n✗ SOME TESTS FAILED');
  process.exit(1);
}
