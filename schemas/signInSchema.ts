import * as z from 'zod'

export const signInSchema = z.object({
    identifier: z.string().min(1, 'Email is required').email('Please enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters').min(1, 'Password is required'),
})