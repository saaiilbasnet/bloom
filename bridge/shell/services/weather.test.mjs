import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';

const weather = {};
runInNewContext(readFileSync(new URL('./weather.js', import.meta.url), 'utf8'), weather);

test('accepts an HTTPS location response and rejects provider errors', () => {
    const city = weather.parseIpapi({success: true, latitude: 27.7, longitude: 85.3, city: 'Kathmandu'});
    assert.equal(city.city, 'Kathmandu');
    assert.equal(city.lat, 27.7);
    assert.equal(city.lon, 85.3);
    assert.equal(weather.parseIpapi({success: false, latitude: 27.7, longitude: 85.3}), null);
});
