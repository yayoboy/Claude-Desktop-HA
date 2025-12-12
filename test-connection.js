#!/usr/bin/env node
/**
 * Test script to verify Home Assistant connection
 */

const HA_URL = process.env.HA_URL || 'http://homeassistant.local:8123';
const HA_TOKEN = process.env.HA_TOKEN;

async function testConnection() {
  console.log('Testing Home Assistant connection...');
  console.log(`URL: ${HA_URL}`);

  if (!HA_TOKEN) {
    console.error('ERROR: HA_TOKEN environment variable is required');
    process.exit(1);
  }

  try {
    const response = await fetch(`${HA_URL}/api/`, {
      headers: {
        'Authorization': `Bearer ${HA_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('SUCCESS! Connected to Home Assistant');
    console.log(`API Response: ${data.message}`);

    // Get version
    const configResponse = await fetch(`${HA_URL}/api/config`, {
      headers: {
        'Authorization': `Bearer ${HA_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (configResponse.ok) {
      const config = await configResponse.json();
      console.log(`Version: ${config.version}`);
      console.log(`Location: ${config.location_name}`);
    }

    // Count entities
    const statesResponse = await fetch(`${HA_URL}/api/states`, {
      headers: {
        'Authorization': `Bearer ${HA_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (statesResponse.ok) {
      const states = await statesResponse.json();
      console.log(`Total entities: ${states.length}`);
    }

    console.log('\nConnection test passed!');

  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    console.error('\nTroubleshooting:');
    console.error('1. Verify HA_URL is correct');
    console.error('2. Verify HA_TOKEN is valid');
    console.error('3. Ensure Home Assistant is running');
    process.exit(1);
  }
}

testConnection();
