import * as z from 'zod'
export const signUpSchema = z.object({
    email: z.string().email('Invalid email').min(1, 'Email is required'),
    password: z.string().min(8, 'Password must be at least 8 characters').min(1, 'Password is required'),
    passwordConfirmation: z.string().min(8, 'Password must be at least 8 characters').min(1, 'Password confirmation is required'),
})
    .refine((data) => data.password === data.passwordConfirmation, {
        message: 'Passwords do not match',
        path: ['passwordConfirmation'],
    })