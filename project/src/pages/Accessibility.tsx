import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Settings as SettingsIcon, Bell, Key, Eye, Type, Mouse, ZoomIn, ZoomOut, X } from 'lucide-react';
import toast from 'react-hot-toast';

declare module 'react' {
  interface CSSProperties {
    '--font-size'?: string;
    '--contrast'?: string;
    '--grayscale'?: string;
  }
}

// Definindo tipos para os estados
type FontSize = 'small' | 'medium' | 'large' | 'x-large';
type Contrast = 'normal' | 'high' | 'inverted';




export default function Accessibility() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [fontSize, setFontSize] = useState<FontSize>('medium');
  const [contrast, setContrast] = useState<Contrast>('normal');
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [grayscale, setGrayscale] = useState<boolean>(false);
  const [enableScreenReader, setEnableScreenReader] = useState<boolean>(false);
  const [isWidgetOpen, setIsWidgetOpen] = useState<boolean>(false);

  useEffect(() => {
    const checkAuth = async () => {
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

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        navigate('/login');
      } finally {
        setIsLoading(false);
      }
    };

    // Type-safe initialization from localStorage
    const savedFontSize = localStorage.getItem('accessibility_fontSize') as FontSize | null;
    if (savedFontSize && ['small', 'medium', 'large', 'x-large'].includes(savedFontSize)) {
      setFontSize(savedFontSize as FontSize);
    }
    
    const savedContrast = localStorage.getItem('accessibility_contrast') as Contrast | null;
    if (savedContrast && ['normal', 'high', 'inverted'].includes(savedContrast)) {
      setContrast(savedContrast as Contrast);
    }
    
    setReducedMotion(localStorage.getItem('accessibility_reducedMotion') === 'true');
    setGrayscale(localStorage.getItem('accessibility_grayscale') === 'true');
    setEnableScreenReader(localStorage.getItem('accessibility_screenReader') === 'true');

    applyAccessibilitySettings();

    checkAuth();
  }, [navigate]);
  
  const getFontSizeValue = (size: FontSize): string => {
    switch (size) {
      case 'small': return '14px';
      case 'medium': return '16px';
      case 'large': return '18px';
      case 'x-large': return '20px';
      default: return '16px';
    }
  };

  const changeFontSize = (size: FontSize) => {
    setFontSize(size);
    document.documentElement.style.setProperty('--font-size', getFontSizeValue(size));
  };

  const applyAccessibilitySettings = () => {
    document.documentElement.style.setProperty('--font-size', getFontSizeValue(fontSize));
    
    document.documentElement.classList.remove('high-contrast', 'inverted');
    if (contrast === 'high') {
      document.documentElement.classList.add('high-contrast');
    } else if (contrast === 'inverted') {
      document.documentElement.classList.add('inverted');
    }
    
    if (grayscale) {
      document.documentElement.classList.add('grayscale');
    } else {
      document.documentElement.classList.remove('grayscale');
    }
    
    if (reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  };

  const updateSetting = (setting: 'fontSize' | 'contrast' | 'reducedMotion' | 'grayscale' | 'screenReader', value: string | boolean) => {
    switch(setting) {
      case 'fontSize':
        if (typeof value === 'string' && ['small', 'medium', 'large', 'x-large'].includes(value)) {
          const fontSizeValue = value as FontSize;
          changeFontSize(fontSizeValue);
          localStorage.setItem('accessibility_fontSize', value);
        }
        break;
      case 'contrast':
        if (typeof value === 'string' && ['normal', 'high', 'inverted'].includes(value)) {
          const contrastValue = value as Contrast;
          setContrast(contrastValue);
          localStorage.setItem('accessibility_contrast', value);
        }
        break;
      case 'reducedMotion':
        if (typeof value === 'boolean') {
          setReducedMotion(value);
          localStorage.setItem('accessibility_reducedMotion', String(value));
        }
        break;
      case 'grayscale':
        if (typeof value === 'boolean') {
          setGrayscale(value);
          localStorage.setItem('accessibility_grayscale', String(value));
        }
        break;
      case 'screenReader':
        if (typeof value === 'boolean') {
          setEnableScreenReader(value);
          localStorage.setItem('accessibility_screenReader', String(value));
        }
        break;
      default:
        break;
    }
    
    setTimeout(applyAccessibilitySettings, 0);
  };

  const saveSettings = () => {
    toast.success('Configurações de acessibilidade salvas!');
    applyAccessibilitySettings();
  };
  
  const resetSettings = () => {
    setFontSize('medium');
    setContrast('normal');
    setReducedMotion(false);
    setGrayscale(false);
    setEnableScreenReader(false);
    
    localStorage.removeItem('accessibility_fontSize');
    localStorage.removeItem('accessibility_contrast');
    localStorage.removeItem('accessibility_reducedMotion');
    localStorage.removeItem('accessibility_grayscale');
    localStorage.removeItem('accessibility_screenReader');
    
    setTimeout(applyAccessibilitySettings, 0);
    
    toast.success('Configurações de acessibilidade resetadas!');
  };

  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.innerHTML = `
      .high-contrast {
        filter: contrast(1.5);
      }
      .grayscale {
        filter: grayscale(1);
      }
      .inverted {
        filter: invert(1);
      }
      .reduced-motion * {
        transition: none !important;
        animation: none !important;
      }
      .animate-fadeIn {
        animation: fadeIn 0.3s ease-in-out;
      }
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(styleEl);
    
    return () => {
      document.head.removeChild(styleEl);
    };
  }, []);

  if (isLoading) {
    return <div className="min-h-screen bg-[#f5f0e1] pt-24 px-4 flex items-center justify-center">Carregando...</div>;
  }

  if (!isAuthenticated) {
    return null; 
  }

  return (
    <>
      <div className="min-h-screen bg-[#f5f0e1] pt-24 px-4 pb-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-[#3e2a1d] text-white p-6 sm:p-8">
              <h1 className="text-2xl sm:text-3xl font-bold">Configurações de Acessibilidade</h1>
              <p className="mt-2 opacity-80">Personalize a experiência para melhor atender suas necessidades</p>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#f5f0e1] rounded-lg p-4">
                  <h2 className="text-lg font-semibold text-[#3e2a1d] mb-4">Menu</h2>
                  <nav className="space-y-2">
                    <Link 
                      to="/settings" 
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#d2b48c] text-[#3e2a1d]"
                    >
                      <SettingsIcon size={16} />
                      Geral
                    </Link>
                    <Link 
                      to="/settings/accessibility" 
                      className="flex items-center gap-2 p-2 rounded-lg bg-[#6b4226] text-white"
                    >
                      <Bell size={16} />
                      Acessibilidade
                    </Link>
                    <Link 
                      to="/change-password" 
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#d2b48c] text-[#3e2a1d]"
                    >
                      <Key size={16} />
                      Trocar Senha
                    </Link>
                  </nav>
                </div>

                <div className="md:col-span-2">
                  <h2 className="text-xl font-semibold text-[#3e2a1d] mb-6">Configurações de Acessibilidade</h2>
                  
                  <div className="space-y-8">
                    <div className="pb-6 border-b">
                      <div className="flex items-center gap-2 mb-3">
                        <Type size={20} className="text-[#6b4226]" />
                        <h3 className="font-medium text-[#3e2a1d]">Tamanho da Fonte</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['small', 'medium', 'large', 'x-large'].map((size) => (
                          <button
                            key={size}
                            onClick={() => updateSetting('fontSize', size)}
                            className={`px-4 py-2 rounded-lg border ${
                              fontSize === size 
                                ? 'bg-[#6b4226] text-white border-[#6b4226]' 
                                : 'bg-white text-[#3e2a1d] border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            {size === 'small' && 'Pequeno'}
                            {size === 'medium' && 'Médio'}
                            {size === 'large' && 'Grande'}
                            {size === 'x-large' && 'Extra Grande'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pb-6 border-b">
                      <div className="flex items-center gap-2 mb-3">
                        <Eye size={20} className="text-[#6b4226]" />
                        <h3 className="font-medium text-[#3e2a1d]">Contraste</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['normal', 'high', 'inverted'].map((cont) => (
                          <button
                            key={cont}
                            onClick={() => updateSetting('contrast', cont)}
                            className={`px-4 py-2 rounded-lg border ${
                              contrast === cont 
                                ? 'bg-[#6b4226] text-white border-[#6b4226]' 
                                : 'bg-white text-[#3e2a1d] border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            {cont === 'normal' && 'Normal'}
                            {cont === 'high' && 'Alto Contraste'}
                            {cont === 'inverted' && 'Cores Invertidas'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pb-6 border-b">
                      <div className="flex items-center gap-2 mb-3">
                        <Mouse size={20} className="text-[#6b4226]" />
                        <h3 className="font-medium text-[#3e2a1d]">Visualização</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <label htmlFor="grayscale" className="text-gray-700">
                            Modo escala de cinza
                          </label>
                          <div 
                            className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${
                              grayscale ? 'bg-[#6b4226]' : 'bg-gray-300'
                            }`}
                            onClick={() => updateSetting('grayscale', !grayscale)}
                          >
                            <div 
                              className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                                grayscale ? 'translate-x-6' : ''
                              }`} 
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <label htmlFor="reducedMotion" className="text-gray-700">
                            Reduzir animações
                          </label>
                          <div 
                            className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${
                              reducedMotion ? 'bg-[#6b4226]' : 'bg-gray-300'
                            }`}
                            onClick={() => updateSetting('reducedMotion', !reducedMotion)}
                          >
                            <div 
                              className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                                reducedMotion ? 'translate-x-6' : ''
                              }`} 
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <label htmlFor="screenReader" className="text-gray-700">
                            Habilitar atributos para leitor de tela
                          </label>
                          <div 
                            className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer ${
                              enableScreenReader ? 'bg-[#6b4226]' : 'bg-gray-300'
                            }`}
                            onClick={() => updateSetting('screenReader', !enableScreenReader)}
                          >
                            <div 
                              className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                                enableScreenReader ? 'translate-x-6' : ''
                              }`} 
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                      <button 
                        onClick={saveSettings}
                        className="py-2 px-6 bg-[#6b4226] hover:bg-[#3e2a1d] text-white rounded-lg transition duration-200"
                      >
                        Salvar Configurações
                      </button>
                      <button 
                        onClick={resetSettings}
                        className="py-2 px-6 border border-[#6b4226] text-[#6b4226] hover:bg-[#f5f0e1] rounded-lg transition duration-200"
                      >
                        Restaurar Padrões
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="fixed bottom-4 right-4 z-50">
        {isWidgetOpen ? (
          <div className="bg-white rounded-lg shadow-xl p-4 w-72 border border-[#d2b48c] animate-fadeIn">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h3 className="font-semibold text-[#3e2a1d] flex items-center">
                Acessibilidade Rápida
              </h3>
              <button 
                onClick={() => setIsWidgetOpen(false)}
                className="text-gray-500 hover:text-[#3e2a1d]"
                aria-label="Fechar menu de acessibilidade"
              >
                <X size={18} />
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#3e2a1d]">Tamanho da Fonte</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => {
                      const sizes = ['small', 'medium', 'large', 'x-large'];
                      const currentIndex = sizes.indexOf(fontSize);
                      const newIndex = Math.max(0, currentIndex - 1);
                      updateSetting('fontSize', sizes[newIndex]);
                    }}
                    className="p-1 bg-[#f5f0e1] rounded-md hover:bg-[#d2b48c] text-[#3e2a1d] disabled:opacity-50"
                    disabled={fontSize === 'small'}
                    aria-label="Diminuir tamanho da fonte"
                  >
                    <ZoomOut size={16} />
                  </button>
                  <button
                    onClick={() => {
                      const sizes = ['small', 'medium', 'large', 'x-large'];
                      const currentIndex = sizes.indexOf(fontSize);
                      const newIndex = Math.min(sizes.length - 1, currentIndex + 1);
                      updateSetting('fontSize', sizes[newIndex]);
                    }}
                    className="p-1 bg-[#f5f0e1] rounded-md hover:bg-[#d2b48c] text-[#3e2a1d] disabled:opacity-50"
                    disabled={fontSize === 'x-large'}
                    aria-label="Aumentar tamanho da fonte"
                  >
                    <ZoomIn size={16} />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#3e2a1d]">Alto Contraste</span>
                <div 
                  className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${
                    contrast === 'high' ? 'bg-[#6b4226]' : 'bg-gray-300'
                  }`}
                  onClick={() => updateSetting('contrast', contrast === 'high' ? 'normal' : 'high')}
                  role="switch"
                  aria-checked={contrast === 'high'}
                  aria-label="Alternar alto contraste"
                >
                  <div 
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      contrast === 'high' ? 'translate-x-5' : ''
                    }`} 
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#3e2a1d]">Escala de Cinza</span>
                <div 
                  className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${
                    grayscale ? 'bg-[#6b4226]' : 'bg-gray-300'
                  }`}
                  onClick={() => updateSetting('grayscale', !grayscale)}
                  role="switch"
                  aria-checked={grayscale}
                  aria-label="Alternar escala de cinza"
                >
                  <div 
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      grayscale ? 'translate-x-5' : ''
                    }`} 
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-[#3e2a1d]">Reduzir Animações</span>
                <div 
                  className={`w-10 h-5 flex items-center rounded-full p-1 cursor-pointer ${
                    reducedMotion ? 'bg-[#6b4226]' : 'bg-gray-300'
                  }`}
                  onClick={() => updateSetting('reducedMotion', !reducedMotion)}
                  role="switch"
                  aria-checked={reducedMotion}
                  aria-label="Alternar redução de animações"
                >
                  <div 
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      reducedMotion ? 'translate-x-5' : ''
                    }`} 
                  />
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-t">
                <Link 
                  to="/settings/accessibility"
                  className="text-sm text-[#6b4226] hover:underline flex items-center justify-center"
                >
                  <SettingsIcon size={14} className="mr-1" />
                  Mais configurações de acessibilidade
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsWidgetOpen(true)}
            className="bg-[#6b4226] hover:bg-[#3e2a1d] text-white p-3 rounded-full shadow-lg"
            aria-label="Abrir menu de acessibilidade"
          >
          
          </button>
        )}
      </div>
    </>
  );
}