import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, fetchMe } from "@/api/auth";
import { useAuthStore } from "@/store/authStore";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { theme } = useTheme();
  const logo = theme === "dark" ? "/ghost_w.png" : "/ghost_b.png";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      setError("Введите имя пользователя и пароль");
      return;
    }

    setLoading(true);
    setError("");

    // Шаг 1: получаем токен
    let token: string;
    try {
      const res = await login(username, password);
      token = res.token;
    } catch {
      setError("Неверный логин или пароль");
      setLoading(false);
      return;
    }

    // Сохраняем токен ДО второго запроса, чтобы apiClient
    // подставил его в заголовок Authorization:
    useAuthStore.getState().setToken(token);

    // Шаг 2: получаем данные пользователя
    try {
      const user = await fetchMe();
      useAuthStore.getState().setCurrentUser(user);
      navigate("/chat");
    } catch {
      useAuthStore.getState().logout();
      setError("Не удалось загрузить профиль пользователя");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl overflow-hidden border border-primary/20">
            <img src={logo} alt="GhostChat" className="h-full w-full object-cover" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold tracking-tight">
              GhostChat
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Защищённый мессенджер • LAN
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-sm text-muted-foreground">
              Имя пользователя
            </Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="operator"
              className="bg-secondary border-border focus:border-primary focus:ring-primary/20"
              autoComplete="username"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm text-muted-foreground">
              Пароль
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-secondary border-border pr-10 focus:border-primary focus:ring-primary/20"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive animate-fade-in">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                Вход...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Войти
              </span>
            )}
          </Button>
        </form>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="h-3 w-3" />
          <span>Соединение зашифровано • TLS 1.3</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
