/**
 * Test Color Schemes - Verification Script
 *
 * Tests all 6 color schemes and both saturation modes
 * to verify the color system implementation.
 */

import { generateRandomTheme } from './server/features/settings/lib/theme-utils.js';

const colorSchemes = [
  'monochromatic',
  'analogous',
  'complementary',
  'split-complementary',
  'triadic',
  'tetradic'
];

const saturationModes = ['professional', 'creative'];

console.log('='.repeat(80));
console.log('COLOR SCHEME VERIFICATION TEST');
console.log('='.repeat(80));
console.log();

// Helper to extract saturation from HSL string
function extractSaturation(hslString) {
  const match = hslString.match(/hsl\([\d.]+,\s*([\d.]+)%/);
  return match ? parseFloat(match[1]) : null;
}

// Test results storage
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

// Test each color scheme with both saturation modes
for (const saturationMode of saturationModes) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`TESTING ${saturationMode.toUpperCase()} MODE`);
  console.log('='.repeat(80));

  for (const colorScheme of colorSchemes) {
    console.log(`\n--- Testing: ${colorScheme} (${saturationMode}) ---`);

    try {
      const theme = generateRandomTheme({
        colorScheme,
        saturationMode
      });

      // Extract saturation values
      const primarySat = extractSaturation(theme.colors.primary);
      const secondarySat = extractSaturation(theme.colors.secondary);
      const accentSat = extractSaturation(theme.colors.accent);

      console.log(`Primary:   ${theme.colors.primary} (sat: ${primarySat}%)`);
      console.log(`Secondary: ${theme.colors.secondary} (sat: ${secondarySat}%)`);
      console.log(`Accent:    ${theme.colors.accent} (sat: ${accentSat}%)`);

      // Verify saturation ranges
      let saturationValid = true;
      let expectedRange = '';

      if (saturationMode === 'professional') {
        expectedRange = '50-70%';
        saturationValid = primarySat >= 50 && primarySat <= 70;
      } else if (saturationMode === 'creative') {
        expectedRange = '70-90%';
        saturationValid = primarySat >= 70 && primarySat <= 90;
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

    } catch (error) {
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
  const randomTheme = generateRandomTheme({ saturationMode: 'professional' });
  const primarySat = extractSaturation(randomTheme.colors.primary);

  console.log(`Primary:   ${randomTheme.colors.primary} (sat: ${primarySat}%)`);
  console.log(`Secondary: ${randomTheme.colors.secondary}`);
  console.log(`Accent:    ${randomTheme.colors.accent}`);

  const saturationValid = primarySat >= 50 && primarySat <= 70;
  if (saturationValid) {
    console.log(`✓ PASS - Random scheme generated successfully`);
    results.passed++;
  } else {
    console.log(`✗ FAIL - Saturation outside expected range`);
    results.failed++;
  }

} catch (error) {
  console.log(`✗ FAIL - Error generating random theme: ${error.message}`);
  results.failed++;
}

// Test invalid inputs (schema validation)
console.log(`\n${'='.repeat(80)}`);
console.log('TESTING SCHEMA VALIDATION (Invalid Inputs)');
console.log('='.repeat(80));

// Test invalid color scheme
console.log('\n--- Testing: invalid colorScheme ---');
try {
  generateRandomTheme({ colorScheme: 'invalid-scheme' });
  console.log('✗ FAIL - Should have rejected invalid colorScheme');
  results.failed++;
} catch (error) {
  console.log(`✓ PASS - Correctly rejected: ${error.message}`);
  results.passed++;
}

// Test invalid saturation mode
console.log('\n--- Testing: invalid saturationMode ---');
try {
  generateRandomTheme({ saturationMode: 'invalid-mode' });
  console.log('✗ FAIL - Should have rejected invalid saturationMode');
  results.failed++;
} catch (error) {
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
