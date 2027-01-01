/**
 * Get the scan type: 'diseased', 'healthy' or 'no_leaf'.
 * Older records have no type, so it is worked out from the other fields.
 */
export function getDiagnosisType(diagnosis) {
    if (diagnosis.type) return diagnosis.type
    if (!diagnosis.has_leaf) return 'no_leaf'
    if (!diagnosis.disease || diagnosis.disease === 'None' || diagnosis.disease === 'Healthy') return 'healthy'
    return 'diseased'
}

/**
 * Average confidence as a percentage, ignoring scans without one.
 */
export function getAverageConfidence(diagnoses) {
    const values = diagnoses.map(d => parseFloat(d.confidence)).filter(value => !Number.isNaN(value))
    if (values.length === 0) return '0%'
    return `${Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)}%`
}
