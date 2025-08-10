import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Coffee, UserCircle, Key, Settings, Mail, Phone, Home, MapPin } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

// Schema de validação
const profileSchema = z.object({
  name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  birthDate: z.string().optional(),
  gender: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function Profile() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
  });

  // Carregar dados do usuário
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await fetch('http://localhost:5000/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Falha ao carregar dados do usuário');
        }

        const data = await response.json();
        setUserData(data.user);
        
        // Preencher o formulário com os dados do usuário
        reset({
          name: data.user.name,
          phoneNumber: data.user.phoneNumber,
          address: data.user.address,
          city: data.user.city,
          state: data.user.state,
          postalCode: data.user.postalCode,
          birthDate: data.user.birthDate,
          gender: data.user.gender,
        });
      } catch (error) {
        console.error('Erro ao carregar dados do usuário:', error);
        toast.error('Erro ao carregar dados do usuário');
        navigate('/login');
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUserData();
  }, [navigate, reset]);

  const onSubmit = async (data: ProfileForm) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch('http://localhost:5000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Falha ao atualizar perfil');
      }

      const result = await response.json();
      setUserData({...userData, ...data});
      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      toast.error('Erro ao atualizar perfil');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] pt-24 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6 sm:p-8 flex items-center justify-center">
          <div className="animate-spin">
            <Coffee size={36} className="text-[#6b4226]" />
          </div>
          <span className="ml-2 text-[#3e2a1d]">Carregando...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e1] pt-24 px-4 pb-12">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-[#3e2a1d] text-white p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold">Meu Perfil</h1>
            <p className="mt-2 opacity-80">Gerencie suas informações pessoais</p>
          </div>
          
          {/* User Info */}
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Sidebar */}
            <div className="text-center">
              <div className="inline-block p-2 bg-[#f5f0e1] rounded-full mb-4">
                <UserCircle size={100} className="text-[#6b4226]" />
              </div>
              <h2 className="text-xl font-semibold text-[#3e2a1d]">{userData?.name}</h2>
              <p className="text-gray-600">{userData?.email}</p>
              {userData?.cpf && (
                <p className="text-gray-600 mt-1">CPF: {userData.cpf}</p>
              )}
              
              <div className="mt-6 space-y-3">
                <div className="bg-[#f5f0e1] p-4 rounded-lg text-[#3e2a1d]">
                  <h3 className="font-medium mb-2 flex items-center justify-center">
                    <Mail className="mr-2" size={16} />
                    Informações de Conta
                  </h3>
                  <div className="text-sm text-left space-y-2">
                    <p className="flex items-start">
                      <span className="font-medium w-24">Email:</span>
                      <span className="text-gray-700">{userData?.email}</span>
                    </p>
                    {userData?.cpf && (
                      <p className="flex items-start">
                        <span className="font-medium w-24">CPF:</span>
                        <span className="text-gray-700">{userData.cpf}</span>
                      </p>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-[#6b4226] italic">Email e CPF não podem ser alterados.</p>
                </div>
                
                <Link 
                  to="/change-password" 
                  className="block py-2 px-4 bg-[#6b4226] hover:bg-[#3e2a1d] text-white rounded-lg transition duration-200 flex items-center justify-center"
                >
                  <Key size={16} className="mr-2" />
                  Alterar Senha
                </Link>
                
                <Link 
                  to="/settings" 
                  className="block py-2 px-4 bg-[#f5f0e1] hover:bg-[#d2b48c] text-[#3e2a1d] rounded-lg transition duration-200 flex items-center justify-center"
                >
                  <Settings size={16} className="mr-2" />
                  Configurações
                </Link>
              </div>
            </div>
            
            {/* Form */}
            <div className="md:col-span-2">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
                  )}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                      Data de Nascimento
                    </label>
                    <input
                      type="date"
                      {...register('birthDate')}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                      Gênero
                    </label>
                    <select
                      {...register('gender')}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                    >
                      <option value="">Selecione</option>
                      <option value="masculino">Masculino</option>
                      <option value="feminino">Feminino</option>
                      <option value="outro">Outro</option>
                      <option value="prefiro-nao-informar">Prefiro não informar</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                    Telefone
                  </label>
                  <input
                    type="text"
                    {...register('phoneNumber')}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                    Endereço
                  </label>
                  <input
                    type="text"
                    {...register('address')}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                      Cidade
                    </label>
                    <input
                      type="text"
                      {...register('city')}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                      Estado
                    </label>
                    <input
                      type="text"
                      {...register('state')}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                    CEP
                  </label>
                  <input
                    type="text"
                    {...register('postalCode')}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent"
                  />
                </div>
                
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full sm:w-auto py-2 px-6 bg-[#6b4226] hover:bg-[#3e2a1d] text-white rounded-lg transition duration-200 flex items-center justify-center disabled:opacity-70"
                  >
                    {isLoading ? (
                      <>
                        <Coffee className="animate-spin mr-2" size={18} />
                        Salvando...
                      </>
                    ) : 'Salvar Alterações'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}