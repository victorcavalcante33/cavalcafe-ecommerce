import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string()
    .email('E-mail inválido')
    .min(5, 'E-mail muito curto')
    .max(100, 'E-mail muito longo'),
  
  password: z.string()
    .min(8, 'Senha deve ter no mínimo 8 caracteres')
});

export const registerSchema = z.object({
  fullName: z.string()
    .min(3, 'Nome deve ter no mínimo 3 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres'),
  
  cpf: z.string()
    .min(14, 'CPF inválido')
    .max(14, 'CPF inválido')
    .refine((cpf) => {
      const numbers = cpf.replace(/\D/g, '');
      return numbers.length === 11;
    }, 'CPF inválido'),
  
  birthDate: z.string()
    .refine((date) => {
      const birthDate = new Date(date);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        return age - 1 >= 18;
      }
      return age >= 18;
    }, 'Você deve ter pelo menos 18 anos'),
  
  gender: z.enum(['masculino', 'feminino', 'não-binário', 'prefiro não informar']),
  
  email: z.string()
    .email('E-mail inválido')
    .min(5, 'E-mail muito curto')
    .max(100, 'E-mail muito longo'),
  
  password: z.string()
    .min(8, 'Senha deve ter no mínimo 8 caracteres'),
  
  confirmPassword: z.string(),
  
  zipCode: z.string()
    .min(9, 'CEP inválido')
    .max(9, 'CEP inválido')
    .refine((cep) => {
      const numbers = cep.replace(/\D/g, '');
      return numbers.length === 8;
    }, 'CEP inválido'),
  
  street: z.string()
    .min(3, 'Endereço deve ter no mínimo 3 caracteres'),
  
  number: z.string()
    .min(1, 'Número é obrigatório'),
  
  complement: z.string()
    .optional(),
  
  district: z.string()
    .min(3, 'Bairro deve ter no mínimo 3 caracteres'),
  
  city: z.string()
    .min(3, 'Cidade deve ter no mínimo 3 caracteres'),
  
  state: z.string()
    .length(2, 'Estado deve ter 2 caracteres')
    .transform(val => val.toUpperCase()),
  
  acceptTerms: z.boolean()
    .refine((val) => val === true, 'Você deve aceitar os termos de uso'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "As senhas não conferem",
  path: ["confirmPassword"],
});