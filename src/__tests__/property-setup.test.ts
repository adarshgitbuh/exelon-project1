/**
 * Property-based testing setup verification
 */

import * as fc from 'fast-check'

describe('Property-Based Testing Setup', () => {
    it('should have fast-check configured correctly', () => {
        fc.assert(
            fc.property(fc.integer(), (n: number) => {
                return n + 0 === n
            })
        )
    })

    it('should support property testing with strings', () => {
        fc.assert(
            fc.property(fc.string(), (s: string) => {
                return s.length >= 0
            })
        )
    })
})