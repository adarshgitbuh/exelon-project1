/**
 * Basic setup test to verify Jest and testing environment are working correctly
 */

describe('Project Setup', () => {
    it('should have Jest configured correctly', () => {
        expect(true).toBe(true)
    })

    it('should support TypeScript', () => {
        const message: string = 'TypeScript is working'
        expect(typeof message).toBe('string')
    })
})