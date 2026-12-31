import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  computeEffectiveAnnualIncome,
  formatFullIndianAddress,
  getEmploymentSummaryRows,
  getFinancialSummaryRows,
} from '../src/utils/applicationSchema.js'
import { evaluateDemoEligibility } from '../src/utils/eligibility.js'
import {
  formatCurrency,
  formatIndianDate,
  formatIndianNumber,
  formatMaskedCardNumber,
} from '../src/utils/formatters.js'
import { INDIAN_STATES_AND_UTS } from '../src/utils/indianLocations.js'
import {
  getPasswordStrength,
  validateApplicationStep,
  validateConfirmPassword,
  validateConfirmPin,
  validateEmail,
  validateIndianPinCode,
  validateMobile,
  validatePin,
  validateProfileForm,
  validateStrongPassword,
} from '../src/utils/validators.js'

describe('Indian currency, number & date formatting', () => {
  it('formats INR with Indian lakh/crore grouping', () => {
    assert.equal(formatCurrency(1000), '₹1,000')
    assert.equal(formatCurrency(10000), '₹10,000')
    assert.equal(formatCurrency(100000), '₹1,00,000')
    assert.equal(formatCurrency(1000000), '₹10,00,000')
    assert.equal(formatCurrency(10000000), '₹1,00,00,000')
    assert.equal(formatIndianNumber(1000000), '10,00,000')
  })

  it('formats dates consistently as DD-MM-YYYY', () => {
    assert.equal(formatIndianDate('2026-12-31'), '31-12-2026')
    assert.equal(formatIndianDate('2026-01-05'), '05-01-2026')
    assert.equal(formatIndianDate('14-11-2026'), '14-11-2026')
  })

  it('masks card numbers to last 4 digits only', () => {
    assert.equal(formatMaskedCardNumber('7194'), '••••  ••••  ••••  7194')
  })

  it('includes all 28 Indian states and 8 union territories', () => {
    assert.equal(INDIAN_STATES_AND_UTS.length, 36)
    assert.ok(INDIAN_STATES_AND_UTS.some((s) => s.value === 'Karnataka'))
    assert.ok(INDIAN_STATES_AND_UTS.some((s) => s.value === 'Delhi'))
  })
})

describe('Indian contact, address, and auth validation', () => {
  it('validates Indian 10-digit mobile numbers with optional +91/0 prefix', () => {
    assert.equal(validateMobile('+91 98765 43210'), '')
    assert.equal(validateMobile('9876543210'), '')
    assert.equal(validateMobile('09876543210'), '')
    assert.notEqual(validateMobile('1234567890'), '')
    assert.notEqual(validateMobile('98765'), '')
    assert.notEqual(validateMobile(''), '')
  })

  it('validates 6-digit Indian PIN codes', () => {
    assert.equal(validateIndianPinCode('560038'), '')
    assert.equal(validateIndianPinCode('110001'), '')
    assert.notEqual(validateIndianPinCode('060038'), '')
    assert.notEqual(validateIndianPinCode('56003'), '')
    assert.notEqual(validateIndianPinCode('56003A'), '')
  })

  it('validates email, password strength, and confirmation', () => {
    assert.equal(validateEmail('aarav.sharma@example.in'), '')
    assert.notEqual(validateEmail('bad-email'), '')
    assert.equal(getPasswordStrength('Abcd1234567!').label, 'Strong')
    assert.equal(validateStrongPassword('Abcd1234567!'), '')
    assert.notEqual(validateStrongPassword('weak'), '')
    assert.equal(validateConfirmPassword('Abcd1234567!', 'Abcd1234567!'), '')
    assert.notEqual(validateConfirmPassword('Abcd1234567!', 'Other123456!'), '')
  })

  it('validates complete Indian profile form', () => {
    const valid = {
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@example.in',
      mobile: '+91 98765 43210',
      houseFlatNumber: 'Flat 402',
      streetArea: 'Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560038',
      employmentStatus: 'salaried',
      employerName: 'TCS',
      annualIncome: '150000',
    }
    assert.deepEqual(validateProfileForm(valid), {})
    assert.ok(formatFullIndianAddress({ ...valid, country: 'India' }).includes('PIN 560038'))
  })
})

describe('Dynamic employment forms, eligibility rules & PIN validation', () => {
  it('annualizes student income accurately and hides salaried fields', () => {
    const student = {
      employmentType: 'student',
      collegeName: 'IIT Madras',
      courseDegree: 'B.Tech',
      currentYearOfStudy: '3rd Year',
      expectedGraduationYear: String(new Date().getFullYear() + 1),
      partTimeIncome: '3000',
      otherIncomeAmount: '1500',
      financialSupportAmount: '500',
      existingCardsCount: '0',
      companyName: 'SHOULD_NOT_SHOW',
    }
    assert.equal(computeEffectiveAnnualIncome(student), 60000)
    assert.equal(evaluateDemoEligibility({ applicationValues: student }).score, 150)
    assert.deepEqual(validateApplicationStep(2, student), {})
    assert.deepEqual(validateApplicationStep(3, student), {})
    assert.ok(!getEmploymentSummaryRows(student).some((r) => r.label === 'Company name'))
    assert.ok(!getFinancialSummaryRows(student).some((r) => r.label === 'Monthly salary'))
  })

  it('validates salaried, self-employed, and non-working paths', () => {
    const salaried = {
      employmentType: 'salaried',
      companyName: 'Infosys',
      jobTitle: 'Analyst',
      employmentStartDate: '2022-05-01',
      annualSalary: '250000',
      monthlySalary: '20833',
      workExperience: '4',
      salaryPaymentFrequency: 'monthly',
      existingObligations: '5000',
      existingCardsCount: '1',
    }
    assert.deepEqual(validateApplicationStep(2, salaried), {})
    assert.deepEqual(validateApplicationStep(3, salaried), {})
    assert.equal(evaluateDemoEligibility({ applicationValues: salaried }).score, 500)
    assert.equal(evaluateDemoEligibility({ applicationValues: salaried }).creditLimit, 40000)

    const selfEmp = {
      employmentType: 'self-employed',
      businessName: 'Shree Tech',
      businessType: 'llp',
      businessRegistrationStatus: 'registered',
      yearsInBusiness: '3',
      annualBusinessIncome: '300000',
      monthlyBusinessIncome: '25000',
      existingObligations: '2000',
      existingCardsCount: '2',
    }
    assert.deepEqual(validateApplicationStep(2, selfEmp), {})
    assert.deepEqual(validateApplicationStep(3, selfEmp), {})
    assert.equal(evaluateDemoEligibility({ applicationValues: selfEmp }).score, 300)
    assert.equal(evaluateDemoEligibility({ applicationValues: selfEmp }).creditLimit, 20000)

    const unemployed = {
      employmentType: 'unemployed',
      currentOccupationStatus: 'job-seeking',
      otherIncomeSources: 'Rental income',
      otherIncomeAmount: '1500',
      financialSupportAmount: '500',
      existingObligations: '0',
      existingCardsCount: '0',
    }
    assert.deepEqual(validateApplicationStep(2, unemployed), {})
    assert.deepEqual(validateApplicationStep(3, unemployed), {})
    const lowOutcome = evaluateDemoEligibility({ applicationValues: unemployed })
    assert.equal(lowOutcome.score, 50)
    assert.equal(lowOutcome.status, 'Additional Documents Required')
  })

  it('gives priority to existing stored credit score', () => {
    const result = evaluateDemoEligibility({
      existingCreditScore: 300,
      annualSalary: 500000,
      existingCardsCount: 0,
    })
    assert.equal(result.score, 300)
    assert.equal(result.tier, 'Gold')
  })

  it('validates 4-digit card PIN and blocks repeated digits', () => {
    assert.equal(validatePin('4829'), '')
    assert.notEqual(validatePin('0000'), '')
    assert.notEqual(validatePin('123'), '')
    assert.equal(validateConfirmPin('4829', '4829'), '')
    assert.notEqual(validateConfirmPin('4829', '4820'), '')
  })
})
