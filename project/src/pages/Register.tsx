import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import InputMask from 'react-input-mask';
import { registerSchema } from '../lib/validations';
import { termsOfUse } from '../lib/terms';
import toast from 'react-hot-toast';

type RegisterFormData = {
  fullName: string;
  cpf: string;
  birthDate: string;
  gender: 'masculino' | 'feminino' | 'não-binário' | 'prefiro não informar';
  email: string;
  password: string;
  confirmPassword: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  acceptTerms: boolean;
};

export default function Register() {
  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    setValue,
    watch 
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const navigate = useNavigate();

  const fetchAddressByZipCode = async (zipCode: string) => {
    const cleanZipCode = zipCode.replace(/\D/g, '');
    if (cleanZipCode.length !== 8) return;

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanZipCode}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        setValue('street', data.logradouro || '');
        setValue('district', data.bairro || '');
        setValue('city', data.localidade || '');
        setValue('state', data.uf || '');
      }
    } catch (error) {
      console.error('Error fetching address:', error);
      toast.error('Erro ao buscar endereço. Tente novamente.');
    }
  };

  const onSubmit = async (data: RegisterFormData) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      // Clean up CPF and ZIP code
      const cleanCpf = data.cpf.replace(/\D/g, '');
      const cleanZipCode = data.zipCode.replace(/\D/g, '');

      // Enviar dados para o backend MongoDB
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          cpf: cleanCpf,
          birthDate: data.birthDate,
          gender: data.gender,
          address: {
            street: data.street,
            number: data.number,
            complement: data.complement || null,
            district: data.district,
            city: data.city,
            state: data.state.toUpperCase(),
            zipCode: cleanZipCode,
          },
          termsAcceptedAt: new Date().toISOString(),
        })
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Erro ao cadastrar usuário');
      }

      toast.success('Cadastro realizado com sucesso!');
      navigate('/register/confirm');
    } catch (error: any) {
      console.error('Registration error:', error);
      
      if (error.message.includes('Email já está em uso')) {
        toast.error('Este e-mail já está cadastrado');
      } else if (error.message.includes('CPF já cadastrado')) {
        toast.error('CPF já cadastrado');
      } else {
        toast.error('Erro ao realizar cadastro. Tente novamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <Link to="/">
            <img 
              src="/logo.png"
              alt="CAVALCAFÉ Logo" 
              className="w-24 mx-auto mb-6"
            />
          </Link>
          <h2 className="text-2xl font-bold text-[#3e2a1d] mb-2">Criar sua conta</h2>
          <p className="text-[#6b4226]">Preencha os dados abaixo</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Dados Pessoais */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-[#3e2a1d] mb-4">Dados Pessoais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Nome completo
                </label>
                <input
                  type="text"
                  {...register('fullName')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.fullName && (
                  <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  CPF
                </label>
                <InputMask
                  mask="999.999.999-99"
                  {...register('cpf')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.cpf && (
                  <p className="text-red-500 text-sm mt-1">{errors.cpf.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Data de Nascimento
                </label>
                <input
                  type="date"
                  {...register('birthDate')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.birthDate && (
                  <p className="text-red-500 text-sm mt-1">{errors.birthDate.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Gênero
                </label>
                <select
                  {...register('gender')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                >
                  <option value="">Selecione...</option>
                  <option value="masculino">Masculino</option>
                  <option value="feminino">Feminino</option>
                  <option value="não-binário">Não-binário</option>
                  <option value="prefiro não informar">Prefiro não informar</option>
                </select>
                {errors.gender && (
                  <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Endereço */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-[#3e2a1d] mb-4">Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  CEP
                </label>
                <InputMask
                  mask="99999-999"
                  {...register('zipCode')}
                  onBlur={(e) => {
                    const zipCode = e.target.value.replace(/\D/g, '');
                    if (zipCode.length === 8) {
                      fetchAddressByZipCode(zipCode);
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.zipCode && (
                  <p className="text-red-500 text-sm mt-1">{errors.zipCode.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Rua
                </label>
                <input
                  type="text"
                  {...register('street')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.street && (
                  <p className="text-red-500 text-sm mt-1">{errors.street.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Número
                </label>
                <input
                  type="text"
                  {...register('number')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.number && (
                  <p className="text-red-500 text-sm mt-1">{errors.number.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Complemento
                </label>
                <input
                  type="text"
                  {...register('complement')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Bairro
                </label>
                <input
                  type="text"
                  {...register('district')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.district && (
                  <p className="text-red-500 text-sm mt-1">{errors.district.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Cidade
                </label>
                <input
                  type="text"
                  {...register('city')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.city && (
                  <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Estado
                </label>
                <input
                  type="text"
                  {...register('state')}
                  maxLength={2}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent uppercase"
                />
                {errors.state && (
                  <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Dados de Acesso */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-[#3e2a1d] mb-4">Dados de Acesso</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  E-mail
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Senha
                </label>
                <input
                  type="password"
                  {...register('password')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                  Confirmar Senha
                </label>
                <input
                  type="password"
                  {...register('confirmPassword')}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                />
                {errors.confirmPassword && (
                  <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Termos de Uso */}
          <div className="flex items-start space-x-2">
            <input
              type="checkbox"
              {...register('acceptTerms')}
              className="mt-1"
            />
            <div>
              <label className="text-sm text-[#3e2a1d]">
                Li e aceito os{' '}
                <button
                  type="button"
                  onClick={() => setShowTerms(true)}
                  className="text-[#6b4226] hover:underline"
                >
                  Termos de Uso
                </button>
              </label>
              {errors.acceptTerms && (
                <p className="text-red-500 text-sm">{errors.acceptTerms.message}</p>
              )}
            </div>
          </div>

          {/* Modal dos Termos de Uso */}
          {showTerms && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
                <h3 className="text-xl font-bold text-[#3e2a1d] mb-4">Termos de Uso</h3>
                <div className="prose prose-sm">
                  <pre className="whitespace-pre-wrap font-sans">{termsOfUse}</pre>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTerms(false)}
                  className="mt-6 w-full bg-[#6b4226] hover:bg-[#3e2a1d] text-white py-2 rounded-lg transition-colors"
                >
                  Fechar
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#6b4226] hover:bg-[#3e2a1d] text-white py-3 rounded-lg transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Cadastrando...' : 'Cadastrar'}
          </button>

          <p className="text-center text-sm text-[#3e2a1d]">
            Já tem uma conta?{' '}
            <Link to="/login" className="text-[#6b4226] hover:underline">
              Faça login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}