import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getAverageConfidence, getDiagnosisType } from '../src/utils/diagnosis.js'

test('uses the saved scan type', () => {
    assert.equal(getDiagnosisType({ type: 'healthy', has_leaf: true, disease: 'Leaf Rust' }), 'healthy')
})

test('works out the type of older records', () => {
    assert.equal(getDiagnosisType({ has_leaf: false }), 'no_leaf')
    assert.equal(getDiagnosisType({ has_leaf: true, disease: null }), 'healthy')
    assert.equal(getDiagnosisType({ has_leaf: true, disease: 'None' }), 'healthy')
    assert.equal(getDiagnosisType({ has_leaf: true, disease: 'Healthy' }), 'healthy')
    assert.equal(getDiagnosisType({ has_leaf: true, disease: 'Leaf Rust' }), 'diseased')
})

test('averages confidence and ignores scans without one', () => {
    assert.equal(getAverageConfidence([{ confidence: '80%' }, { confidence: '91%' }, { confidence: null }]), '86%')
    assert.equal(getAverageConfidence([{ confidence: null }]), '0%')
    assert.equal(getAverageConfidence([]), '0%')
})
