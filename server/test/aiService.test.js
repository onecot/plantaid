import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseAnalysis } from '../services/aiService.js'

const diseased = {
    hasLeaf: true,
    message: null,
    diagnosis: { disease: 'Leaf Rust', confidence: '85%', severity: 'Medium' },
    symptoms: ['Orange spots'],
    treatment: ['Remove infected leaves'],
    prevention: ['Avoid wet leaves'],
}

test('parses plain JSON', () => {
    assert.deepEqual(parseAnalysis(JSON.stringify(diseased)), diseased)
})

test('parses JSON inside a Markdown code block', () => {
    assert.deepEqual(parseAnalysis('```json\n' + JSON.stringify(diseased) + '\n```'), diseased)
    assert.deepEqual(parseAnalysis('```\n' + JSON.stringify(diseased) + '\n```\n'), diseased)
})

test('a healthy plant never has a severity', () => {
    const reply = { hasLeaf: true, diagnosis: { disease: 'Healthy', confidence: '90%', severity: 'High' } }
    assert.equal(parseAnalysis(JSON.stringify(reply)).diagnosis.severity, 'No severity')
})

test('an image without a leaf has no diagnosis', () => {
    const reply = { hasLeaf: false, message: 'No plant leaf detected in this image.', diagnosis: { disease: 'Leaf Rust' } }
    const result = parseAnalysis(JSON.stringify(reply))
    assert.equal(result.diagnosis, null)
    assert.equal(result.message, 'No plant leaf detected in this image.')
})

test('fills in missing fields', () => {
    assert.deepEqual(parseAnalysis('{"hasLeaf":true}'), {
        hasLeaf: true,
        message: null,
        diagnosis: { disease: 'Unknown', confidence: '0%', severity: 'Unknown' },
        symptoms: [],
        treatment: [],
        prevention: [],
    })
})

test('throws on a reply that is not JSON', () => {
    assert.throws(() => parseAnalysis('Sorry, I cannot help with that.'), SyntaxError)
})
