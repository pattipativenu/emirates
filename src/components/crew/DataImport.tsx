import { useState, useRef } from 'react'
import { DataImportService, type ExcelCrewData } from '@/services/dataImportService'

interface DataImportProps {
    onImportComplete?: (result: { success: number; errors: string[] }) => void
    onClose?: () => void
}

export function DataImport({ onImportComplete, onClose }: DataImportProps) {
    const [file, setFile] = useState<File | null>(null)
    const [parsedData, setParsedData] = useState<ExcelCrewData[]>([])
    const [validationResult, setValidationResult] = useState<{
        valid: ExcelCrewData[]
        invalid: { data: ExcelCrewData; errors: string[] }[]
    } | null>(null)
    const [importing, setImporting] = useState(false)
    const [importResult, setImportResult] = useState<{ success: number; errors: string[] } | null>(null)
    const [step, setStep] = useState<'upload' | 'validate' | 'import' | 'complete'>('upload')
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = async (selectedFile: File) => {
        setFile(selectedFile)
        try {
            const data = await DataImportService.parseExcelFile(selectedFile)
            setParsedData(data)

            const validation = DataImportService.validateCrewData(data)
            setValidationResult(validation)
            setStep('validate')
        } catch (error) {
            alert(`Error parsing file: ${error instanceof Error ? error.message : 'Unknown error'}`)
        }
    }

    const handleImport = async () => {
        if (!validationResult?.valid.length) return

        setImporting(true)
        setStep('import')

        try {
            const result = await DataImportService.importCrewData(validationResult.valid)
            setImportResult(result)
            setStep('complete')
            onImportComplete?.(result)
        } catch (error) {
            console.error('Import error:', error)
            alert(`Error importing data: ${error instanceof Error ? error.message : 'Unknown error'}`)
            setStep('validate') // Go back to validation step on error
        } finally {
            setImporting(false)
        }
    }

    const resetImport = () => {
        setFile(null)
        setParsedData([])
        setValidationResult(null)
        setImportResult(null)
        setStep('upload')
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Import Crew Data</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center justify-center mb-8">
                    <div className="flex items-center space-x-4">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step === 'upload' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'
                            }`}>
                            {step === 'upload' ? '1' : '✓'}
                        </div>
                        <div className={`w-16 h-1 ${step === 'upload' ? 'bg-gray-300' : 'bg-green-600'}`}></div>
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step === 'validate' ? 'bg-blue-600 text-white' :
                            step === 'upload' ? 'bg-gray-300 text-gray-600' : 'bg-green-600 text-white'
                            }`}>
                            {step === 'validate' ? '2' : step === 'upload' ? '2' : '✓'}
                        </div>
                        <div className={`w-16 h-1 ${['import', 'complete'].includes(step) ? 'bg-green-600' : 'bg-gray-300'}`}></div>
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step === 'import' ? 'bg-blue-600 text-white' :
                            step === 'complete' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'
                            }`}>
                            {step === 'complete' ? '✓' : '3'}
                        </div>
                    </div>
                </div>

                {/* Step Content */}
                {step === 'upload' && (
                    <div className="text-center">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 mb-6">
                            <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Excel File</h3>
                            <p className="text-gray-600 mb-4">Select an Excel file (.xlsx, .xls) containing crew data</p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                                className="hidden"
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                                Choose File
                            </button>
                        </div>

                        <div className="text-left bg-gray-50 rounded-lg p-4">
                            <h4 className="font-medium text-gray-900 mb-2">Expected Columns:</h4>
                            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                <div>• Name (required)</div>
                                <div>• Email</div>
                                <div>• Position</div>
                                <div>• Region</div>
                                <div>• Status</div>
                                <div>• Experience</div>
                                <div>• Phone</div>
                                <div>• Fatigue Level</div>
                                <div>• Sleep Quality</div>
                                <div>• Heart Rate</div>
                                <div>• Wellness Score</div>
                                <div>• Certifications</div>
                            </div>
                        </div>
                    </div>
                )}

                {step === 'validate' && validationResult && (
                    <div>
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Validation Results</h3>
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-green-600">{validationResult.valid.length}</div>
                                    <div className="text-sm text-green-700">Valid Records</div>
                                </div>
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                    <div className="text-2xl font-bold text-red-600">{validationResult.invalid.length}</div>
                                    <div className="text-sm text-red-700">Invalid Records</div>
                                </div>
                            </div>
                        </div>

                        {validationResult.invalid.length > 0 && (
                            <div className="mb-6">
                                <h4 className="font-medium text-gray-900 mb-3">Invalid Records:</h4>
                                <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-lg">
                                    {validationResult.invalid.map((item, index) => (
                                        <div key={index} className="p-3 border-b border-gray-100 last:border-b-0">
                                            <div className="font-medium text-gray-900">{item.data.name || 'Unnamed'}</div>
                                            <div className="text-sm text-red-600">
                                                {item.errors.join(', ')}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between">
                            <button
                                onClick={resetImport}
                                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Start Over
                            </button>
                            <button
                                onClick={handleImport}
                                disabled={validationResult.valid.length === 0}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                                Import {validationResult.valid.length} Valid Records
                            </button>
                        </div>
                    </div>
                )}

                {step === 'import' && importing && (
                    <div className="text-center">
                        <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Importing Data...</h3>
                        <p className="text-gray-600">Please wait while we import your crew data from {file?.name}</p>
                        <p className="text-sm text-gray-500 mt-2">Processing {parsedData.length} records...</p>
                    </div>
                )}

                {step === 'complete' && importResult && (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Import Complete!</h3>
                        <div className="mb-6">
                            <div className="text-2xl font-bold text-green-600 mb-1">{importResult.success}</div>
                            <div className="text-gray-600">Records imported successfully</div>
                        </div>

                        {importResult.errors.length > 0 && (
                            <div className="mb-6">
                                <h4 className="font-medium text-gray-900 mb-3">Import Errors:</h4>
                                <div className="max-h-32 overflow-y-auto bg-red-50 border border-red-200 rounded-lg p-3">
                                    {importResult.errors.map((error, index) => (
                                        <div key={index} className="text-sm text-red-700 mb-1 last:mb-0">
                                            {error}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex justify-center space-x-3">
                            <button
                                onClick={resetImport}
                                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Import More Data
                            </button>
                            <button
                                onClick={onClose}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}