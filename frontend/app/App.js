import React, { useEffect, useState } from 'react';
import { Calendar } from 'react-native-calendars';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  Modal,
  FlatList,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { API_BASE_URL, api, clearToken, getToken, setToken } from './src/api';

const TABS = {
  SALA: 'sala',
  FUNCOES: 'funcoes',
  ESCALAS: 'escalas',
  PERFIL: 'perfil',
};

const styles = StyleSheet.create({
  gradientBackground: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  padding: {
    padding: 16,
    paddingBottom: 28,
  },
  authScroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  authCard: {
    backgroundColor: 'rgba(2, 8, 23, 0.82)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e2b43',
    padding: 18,
    shadowColor: '#020617',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  authTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#f8fafc',
    marginBottom: 6,
  },
  authSubtitle: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 16,
  },
  header: {
    fontSize: 24,
    fontWeight: '800',
    color: '#f1f5f9',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: '#e2e8f0',
    fontSize: 15,
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputWithToggle: {
    flex: 1,
    marginBottom: 0,
  },
  togglePasswordBtn: {
    marginLeft: 8,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  togglePasswordText: {
    color: '#e2e8f0',
    fontWeight: '700',
  },
  linkButton: {
    alignSelf: 'center',
    marginTop: 8,
  },
  linkText: {
    color: '#60a5fa',
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#0f62fe',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#0f62fe',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  buttonSecondary: {
    backgroundColor: '#1e293b',
  },
  buttonDanger: {
    backgroundColor: '#e11d48',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  card: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#273449',
    shadowColor: '#020617',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#e5e7eb',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
  },
  badge: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  badgeGreen: {
    backgroundColor: '#22c55e',
  },
  badgeYellow: {
    backgroundColor: '#f59e0b',
  },
  badgeRed: {
    backgroundColor: '#ef4444',
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderTopColor: '#1f2a3d',
    paddingVertical: 10,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    marginHorizontal: 6,
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: '#1e293b',
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
  },
  tabButtonTextActive: {
    color: '#0f62fe',
  },
  scheduleCard: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#14b8a6',
    borderWidth: 1,
    borderTopColor: '#1f2a3d',
    borderRightColor: '#1f2a3d',
    borderBottomColor: '#1f2a3d',
  },
  emojiBadge: {
    fontSize: 32,
    marginRight: 12,
  },
  dateButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 999,
    backgroundColor: '#1e293b',
  },
  dateButtonActive: {
    backgroundColor: '#0f62fe',
  },
  dateButtonText: {
    color: '#cbd5e1',
    fontWeight: '600',
    fontSize: 12,
  },
  dateButtonTextActive: {
    color: '#fff',
  },
});

export default function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [currentGroup, setCurrentGroup] = useState(null);
  const [tab, setTab] = useState(TABS.SALA);
  const [authMode, setAuthMode] = useState('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotPassword, setForgotPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [groupAction, setGroupAction] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [groupCode, setGroupCode] = useState('');
  const [membership, setMembership] = useState(null);
  const [groupUsers, setGroupUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedScheduleDate, setSelectedScheduleDate] = useState(null);
  const [selectedAvailabilityScheduleId, setSelectedAvailabilityScheduleId] = useState('');
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [showScheduleDetail, setShowScheduleDetail] = useState(false);
  const [showNewScheduleForm, setShowNewScheduleForm] = useState(false);
  const [newScheduleDate, setNewScheduleDate] = useState('');
  const [newScheduleShift, setNewScheduleShift] = useState('Noite');
  const [newScheduleRoleId, setNewScheduleRoleId] = useState('');
  const [newScheduleAssignedUserId, setNewScheduleAssignedUserId] = useState('');
  const [newScheduleServiceName, setNewScheduleServiceName] = useState('');
  const [newScheduleNotes, setNewScheduleNotes] = useState('');
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleEmoji, setNewRoleEmoji] = useState('');
  const [showNewRoleForm, setShowNewRoleForm] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const normalizeRoleText = (value = '') =>
    String(value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const getRolePreset = (roleName = '') => {
    const normalized = normalizeRoleText(roleName);
    if (!normalized) return null;
    if (normalized.includes('social midia') || normalized.includes('midia social') || normalized.includes('social')) {
      return { name: 'Social Mídia', emoji: '📱' };
    }
    if (normalized.includes('projecao') || normalized.includes('projetor')) {
      return { name: 'Projeção', emoji: '💻' };
    }
    if (
      normalized.includes('transmissao') ||
      normalized.includes('stream') ||
      normalized.includes('live') ||
      normalized.includes('rede social')
    ) {
      return { name: 'Transmissão', emoji: '🖥️' };
    }
    return null;
  };

  const handleNewRoleNameChange = (value) => {
    setNewRoleName(value);
    const preset = getRolePreset(value);
    setNewRoleEmoji(preset?.emoji || '');
  };

  useEffect(() => {
    loadInitial();
    const interval = setInterval(refreshData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!newScheduleRoleId && roles.length > 0) {
      setNewScheduleRoleId(roles[0].id);
    }
  }, [roles, newScheduleRoleId]);

  useEffect(() => {
    if (!newScheduleAssignedUserId && groupUsers.length > 0) {
      setNewScheduleAssignedUserId(groupUsers[0].id);
    }
  }, [groupUsers, newScheduleAssignedUserId]);

  useEffect(() => {
    if (!selectedScheduleDate) {
      setSelectedAvailabilityScheduleId('');
      return;
    }

    const schedulesOnDate = schedules.filter((s) => s.eventDate === selectedScheduleDate);
    const hasCurrent = schedulesOnDate.some((s) => s.id === selectedAvailabilityScheduleId);

    if (!hasCurrent) {
      setSelectedAvailabilityScheduleId(schedulesOnDate[0]?.id || '');
    }
  }, [schedules, selectedScheduleDate, selectedAvailabilityScheduleId]);

  const resetSessionAndGoToLogin = async () => {
    await clearToken();
    api.setToken('');
    setUser(null);
    setCurrentGroup(null);
    setMembership(null);
    setGroupUsers([]);
    setRoles([]);
    setSchedules([]);
    setSelectedScheduleDate(null);
    setSelectedSchedule(null);
    setShowScheduleDetail(false);
    setShowNewScheduleForm(false);
    setNewScheduleDate('');
    setNewScheduleShift('Noite');
    setNewScheduleRoleId('');
    setNewScheduleAssignedUserId('');
    setNewScheduleServiceName('');
    setNewScheduleNotes('');
    setShowNewRoleForm(false);
    setNewRoleName('');
    setNewRoleEmoji('');
    setGroupAction(null);
    setGroupName('');
    setGroupCode('');
    setProfileName('');
    setProfileEmail('');
    setCurrentPassword('');
    setNewPassword('');
    setLoginEmail('');
    setLoginPassword('');
    setShowLoginPassword(false);
    setRegisterName('');
    setRegisterEmail('');
    setRegisterPassword('');
    setShowRegisterPassword(false);
    setForgotEmail('');
    setForgotPassword('');
    setForgotConfirmPassword('');
    setTab(TABS.SALA);
    setAuthMode('login');
  };

  const isInvalidTokenError = (err) => {
    const message = String(err?.message || '').toLowerCase();
    return (
      message.includes('token obrigatório') ||
      message.includes('token obrigatorio') ||
      message.includes('token inválido') ||
      message.includes('token invalido') ||
      message.includes('erro 401')
    );
  };

  const loadInitial = async () => {
    try {
      const token = await getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      await refreshData();
    } catch (err) {
      console.error('Init error:', err);
      setLoading(false);
    }
  };

  const refreshData = async () => {
    try {
      const token = await getToken();
      if (!token) {
        setLoading(false);
        return;
      }

      const me = await api.get('/group/me');
      setUser(me.user);
      setCurrentGroup(me.group);
      setMembership(me.membership);

      if (me.group) {
        const usersResult = await api.get('/group/users');
        setGroupUsers(usersResult.users || []);

        const rolesResult = await api.get('/roles');
        setRoles(rolesResult.roles || []);

        const schedulesResult = await api.get('/schedules');
        const sorted = (schedulesResult.schedules || []).sort((a, b) => {
          const dateA = new Date(a.eventDate);
          const dateB = new Date(b.eventDate);
          return dateA - dateB;
        });
        setSchedules(sorted);
        if (sorted.length > 0 && !selectedScheduleDate) {
          setSelectedScheduleDate(sorted[0].eventDate);
        }
      }
    } catch (err) {
      if (isInvalidTokenError(err)) {
        await resetSessionAndGoToLogin();
        return;
      }
      console.error('Refresh error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ==================== AUTH ====================
  const handleLogin = async () => {
    if (!loginEmail.trim() || !loginPassword.trim()) {
      Alert.alert('Ação necessária', 'E-mail e senha obrigatórios');
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.post('/auth/login', {
        email: loginEmail,
        password: loginPassword,
      }, { skipAuth: true });
      await setToken(result.token);
      api.setToken(result.token);
      setUser(result.user);
      setLoginEmail('');
      setLoginPassword('');
      setAuthMode('login');
      if (!result.user.currentGroupId) {
        setGroupAction(null);
      }
      await refreshData();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao entrar');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async () => {
    if (!registerName.trim() || !registerEmail.trim() || !registerPassword.trim()) {
      Alert.alert('Ação necessária', 'Todos os campos obrigatórios');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/auth/register', {
        name: registerName,
        email: registerEmail,
        password: registerPassword,
      }, { skipAuth: true });
      Alert.alert('Sucesso', 'Cadastro realizado! Faça login agora.');
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setAuthMode('login');
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao cadastrar');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail.trim() || !forgotPassword.trim() || !forgotConfirmPassword.trim()) {
      Alert.alert('Ação necessária', 'E-mail, nova senha e confirmação são obrigatórios');
      return;
    }

    if (forgotPassword !== forgotConfirmPassword) {
      Alert.alert('Ação necessária', 'A confirmação da senha não confere');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', {
        email: forgotEmail,
        newPassword: forgotPassword,
        confirmPassword: forgotConfirmPassword,
      }, { skipAuth: true });
      Alert.alert('Sucesso', 'Senha redefinida. Faça login com a nova senha.');
      setForgotEmail('');
      setForgotPassword('');
      setForgotConfirmPassword('');
      setAuthMode('login');
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao redefinir senha');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Ação necessária', 'Nome do grupo obrigatório');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/groups/create', { groupName });
      setGroupName('');
      setGroupAction(null);
      await refreshData();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao criar grupo');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!groupCode.trim()) {
      Alert.alert('Ação necessária', 'Código obrigatório');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/groups/join', { code: groupCode });
      setGroupCode('');
      setGroupAction(null);
      await refreshData();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Código inválido');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      (async () => {
        await resetSessionAndGoToLogin();
        if (typeof globalThis !== 'undefined' && globalThis.location?.reload) {
          globalThis.location.reload();
        }
      })();
      return;
    }

    Alert.alert('Confirmar', 'Sair da conta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await resetSessionAndGoToLogin();
        },
      },
    ]);
  };

  // ==================== ROLES ====================
  const handleCreateRole = async () => {
    if (!newRoleName.trim()) {
      Alert.alert('Ação necessária', 'Nome da função obrigatório');
      return;
    }

    const preset = getRolePreset(newRoleName);
    if (!preset) {
      Alert.alert('Ação necessária', 'Use somente: Social Mídia, Projeção ou Transmissão');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/roles', { name: preset.name, emoji: preset.emoji });
      setNewRoleName('');
      setNewRoleEmoji('');
      setShowNewRoleForm(false);
      await refreshData();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao criar função');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRole = (roleId) => {
    Alert.alert('Confirmar', 'Deletar esta função?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Deletar',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/roles/${roleId}`);
            await refreshData();
          } catch (err) {
            Alert.alert('Erro', err.message || 'Falha ao deletar');
          }
        },
      },
    ]);
  };

  // ==================== SCHEDULES ====================
  const handleCreateSchedule = async () => {
    if (!newScheduleDate.trim()) {
      Alert.alert('Ação necessária', 'Informe a data da escala (AAAA-MM-DD)');
      return;
    }

    if (!newScheduleRoleId || !newScheduleAssignedUserId) {
      Alert.alert('Ação necessária', 'Selecione função e pessoa');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/schedules', {
        eventDate: newScheduleDate.trim(),
        shift: newScheduleShift.trim() || 'Noite',
        roleId: newScheduleRoleId,
        assignedUserId: newScheduleAssignedUserId,
        serviceName: newScheduleServiceName.trim(),
        notes: newScheduleNotes.trim(),
      });

      setShowNewScheduleForm(false);
      setNewScheduleDate('');
      setNewScheduleShift('Noite');
      setNewScheduleServiceName('');
      setNewScheduleNotes('');
      await refreshData();
      Alert.alert('Sucesso', 'Escala criada com sucesso');
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao criar escala');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateUserRole = async (targetUserId, role) => {
    try {
      await api.put(`/group/users/${targetUserId}/role`, { role });
      await refreshData();
      Alert.alert('Sucesso', role === 'admin' ? 'Usuário promovido a admin' : 'Usuário voltou para membro');
    } catch (err) {
      let msg = 'Falha ao atualizar papel do usuário';
      if (err.response && err.response.data && err.response.data.error) {
        msg = err.response.data.error;
      } else if (err.message) {
        msg = err.message;
      }
      Alert.alert('Erro', msg);
    }
  };

  const handleSetMyAvailability = async (availability) => {
    try {
      await api.put('/group/me/availability', { availability });
      await refreshData();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao atualizar disponibilidade');
    }
  };

  const handleSetMyAvailabilityForSchedule = async (scheduleId, availability) => {
    if (!scheduleId) {
      Alert.alert('Ação necessária', 'Selecione uma escala para atualizar a disponibilidade');
      return;
    }

    try {
      await api.put('/group/me/availability', { scheduleId, availability });
      await refreshData();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao atualizar disponibilidade da escala');
    }
  };

  // ==================== PROFILE ====================
  const handleUpdateProfile = async () => {
    setSubmitting(true);
    try {
      await api.put('/users/me', { name: profileName, email: profileEmail });
      Alert.alert('Sucesso', 'Perfil atualizado');
      await refreshData();
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao atualizar');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword.trim() || !newPassword.trim()) {
      Alert.alert('Ação necessária', 'Ambas as senhas obrigatórias');
      return;
    }

    setSubmitting(true);
    try {
      await api.put('/users/me/password', { currentPassword, newPassword });
      Alert.alert('Sucesso', 'Senha alterada');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      Alert.alert('Erro', err.message || 'Falha ao alterar senha');
    } finally {
      setSubmitting(false);
    }
  };

  // ==================== RENDER ====================
  if (loading) {
    return (
      <SafeAreaProvider>
        <LinearGradient colors={['#05070d', '#0b1220', '#111827']} style={styles.gradientBackground}>
          <SafeAreaView style={styles.container}>
            <View style={styles.loadingCenter}>
              <ActivityIndicator size="large" color="#0f62fe" />
            </View>
          </SafeAreaView>
        </LinearGradient>
      </SafeAreaProvider>
    );
  }

  if (!user) {
    return (
      <SafeAreaProvider>
        <LinearGradient colors={['#05070d', '#0b1220', '#111827']} style={styles.gradientBackground}>
          <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={[styles.padding, styles.authScroll]}>
              <View style={styles.authCard}>
                {authMode === 'login' && (
                  <>
                    <Text style={styles.authTitle}>Turnify</Text>
                    <Text style={styles.authSubtitle}>Acesse sua conta para continuar</Text>

                    <TextInput
                      style={styles.input}
                      placeholder="E-mail ou Login"
                      placeholderTextColor="#7c8aa3"
                      value={loginEmail}
                      onChangeText={setLoginEmail}
                      editable={!submitting}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />

                    <View style={[styles.inputRow, { marginBottom: 12 }]}>
                      <TextInput
                        style={[styles.input, styles.inputWithToggle]}
                        placeholder="Senha"
                        placeholderTextColor="#7c8aa3"
                        value={loginPassword}
                        onChangeText={setLoginPassword}
                        secureTextEntry={!showLoginPassword}
                        editable={!submitting}
                      />
                      <TouchableOpacity style={styles.togglePasswordBtn} onPress={() => setShowLoginPassword((v) => !v)}>
                        <Text style={styles.togglePasswordText}>{showLoginPassword ? '🙈' : '👁️'}</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={submitting}>
                      {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>➡ Entrar</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setAuthMode('register')} disabled={submitting}>
                      <Text style={styles.buttonText}>➕ Criar conta</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.linkButton} onPress={() => setAuthMode('forgot')} disabled={submitting}>
                      <Text style={styles.linkText}>Esqueci minha senha</Text>
                    </TouchableOpacity>
                  </>
                )}

                {authMode === 'register' && (
                  <>
                    <Text style={styles.authTitle}>Criar Conta</Text>
                    <Text style={styles.authSubtitle}>Preencha os campos para se cadastrar</Text>

                    <TextInput
                      style={styles.input}
                      placeholder="Nome completo"
                      placeholderTextColor="#7c8aa3"
                      value={registerName}
                      onChangeText={setRegisterName}
                      editable={!submitting}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="E-mail"
                      placeholderTextColor="#7c8aa3"
                      value={registerEmail}
                      onChangeText={setRegisterEmail}
                      editable={!submitting}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />

                    <View style={[styles.inputRow, { marginBottom: 12 }]}>
                      <TextInput
                        style={[styles.input, styles.inputWithToggle]}
                        placeholder="Senha"
                        placeholderTextColor="#7c8aa3"
                        value={registerPassword}
                        onChangeText={setRegisterPassword}
                        secureTextEntry={!showRegisterPassword}
                        editable={!submitting}
                      />
                      <TouchableOpacity style={styles.togglePasswordBtn} onPress={() => setShowRegisterPassword((v) => !v)}>
                        <Text style={styles.togglePasswordText}>{showRegisterPassword ? '🙈' : '👁️'}</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={submitting}>
                      {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>✅ Cadastrar</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setAuthMode('login')} disabled={submitting}>
                      <Text style={styles.buttonText}>← Voltar para login</Text>
                    </TouchableOpacity>
                  </>
                )}

                {authMode === 'forgot' && (
                  <>
                    <Text style={styles.authTitle}>Recuperar Senha</Text>
                    <Text style={styles.authSubtitle}>Informe seu e-mail e defina a nova senha.</Text>

                    <TextInput
                      style={styles.input}
                      placeholder="E-mail"
                      placeholderTextColor="#7c8aa3"
                      value={forgotEmail}
                      onChangeText={setForgotEmail}
                      editable={!submitting}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Nova senha"
                      placeholderTextColor="#7c8aa3"
                      value={forgotPassword}
                      onChangeText={setForgotPassword}
                      secureTextEntry
                      editable={!submitting}
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Confirmar nova senha"
                      placeholderTextColor="#7c8aa3"
                      value={forgotConfirmPassword}
                      onChangeText={setForgotConfirmPassword}
                      secureTextEntry
                      editable={!submitting}
                    />

                    <TouchableOpacity style={styles.button} onPress={handleForgotPassword} disabled={submitting}>
                      {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Redefinir senha</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setAuthMode('login')} disabled={submitting}>
                      <Text style={styles.buttonText}>← Voltar para login</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </ScrollView>
          </SafeAreaView>
        </LinearGradient>
      </SafeAreaProvider>
    );
  }

  if (!currentGroup) {
    return (
      <SafeAreaProvider>
        <LinearGradient colors={['#05070d', '#0b1220', '#111827']} style={styles.gradientBackground}>
          <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={[styles.padding, styles.authScroll]}>
              <View style={styles.authCard}>
                {!groupAction ? (
                  <>
                    <Text style={styles.authTitle}>👥 Grupo</Text>
                    <Text style={styles.authSubtitle}>Escolha se deseja criar um grupo novo ou entrar com código.</Text>
                    <TouchableOpacity style={styles.button} onPress={() => setGroupAction('create')}>
                      <Text style={styles.buttonText}>➕ Criar Grupo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={() => setGroupAction('join')}>
                      <Text style={styles.buttonText}>🔓 Entrar em Grupo</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={handleLogout}>
                      <Text style={styles.buttonText}>🚪 Sair</Text>
                    </TouchableOpacity>
                  </>
                ) : groupAction === 'create' ? (
                  <>
                    <Text style={styles.authTitle}>✨ Novo Grupo</Text>
                    <Text style={styles.authSubtitle}>Digite um nome para criar seu grupo.</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Nome do grupo"
                      placeholderTextColor="#7c8aa3"
                      value={groupName}
                      onChangeText={setGroupName}
                      editable={!submitting}
                    />
                    <TouchableOpacity style={styles.button} onPress={handleCreateGroup} disabled={submitting}>
                      {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>✅ Criar</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.button, styles.buttonSecondary]}
                      onPress={() => setGroupAction(null)}
                      disabled={submitting}
                    >
                      <Text style={styles.buttonText}>← Voltar</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <Text style={styles.authTitle}>🔑 Entrar no Grupo</Text>
                    <Text style={styles.authSubtitle}>Informe o código do grupo para participar.</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Digite o código (ex: A1B2C3)"
                      placeholderTextColor="#7c8aa3"
                      value={groupCode}
                      onChangeText={(v) => setGroupCode(v.toUpperCase())}
                      editable={!submitting}
                    />
                    <TouchableOpacity style={styles.button} onPress={handleJoinGroup} disabled={submitting}>
                      {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>🚀 Entrar</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.button, styles.buttonSecondary]}
                      onPress={() => setGroupAction(null)}
                      disabled={submitting}
                    >
                      <Text style={styles.buttonText}>← Voltar</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </ScrollView>
          </SafeAreaView>
        </LinearGradient>
      </SafeAreaProvider>
    );
  }

  // ==================== TABS ====================
  const getAvailabilityMeta = (availability) => {
    if (availability === 'available') {
      return { label: 'Disponível', style: styles.badgeGreen };
    }
    if (availability === 'maybe') {
      return { label: 'Talvez', style: styles.badgeYellow };
    }
    return { label: 'Indisponível', style: styles.badgeRed };
  };

  const findAvailabilityBySchedule = (schedule) => {
    if (schedule?.assignedUserAvailability) {
      return schedule.assignedUserAvailability;
    }

    const assignedId = String(schedule?.assignedUser?.id || schedule?.assignedUser?._id || '');
    const member = groupUsers.find((u) => String(u.id) === assignedId);
    return member?.availability || 'unavailable';
  };

  const getScheduleAvailabilityFromMembership = (scheduleId) => {
    const key = String(scheduleId || '');
    if (!key) {
      return membership?.availability || 'maybe';
    }

    const bySchedule = membership?.availabilityBySchedule;
    if (bySchedule && typeof bySchedule.get === 'function') {
      return bySchedule.get(key) || membership?.availability || 'maybe';
    }

    return bySchedule?.[key] || membership?.availability || 'maybe';
  };

  const formatDateBR = (dateString) => {
    const raw = String(dateString || '').trim();
    if (!raw) {
      return 'Data não informada';
    }

    // ISO sem horário (YYYY-MM-DD): evita problemas de timezone do navegador.
    const isoDateMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoDateMatch) {
      return `${isoDateMatch[3]}/${isoDateMatch[2]}/${isoDateMatch[1]}`;
    }

    // Já no formato BR.
    const brDateMatch = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (brDateMatch) {
      return raw;
    }

    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) {
      return raw;
    }

    return date.toLocaleDateString('pt-BR');
  };

  const uniqueDates = [...new Set(schedules.map((s) => s.eventDate))];
  const filteredSchedules = selectedScheduleDate
    ? schedules.filter((s) => s.eventDate === selectedScheduleDate)
    : [];
  const selectedAvailabilitySchedule = filteredSchedules.find((s) => s.id === selectedAvailabilityScheduleId) || null;
  const myAvailabilityForSelectedSchedule = getScheduleAvailabilityFromMembership(selectedAvailabilitySchedule?.id);
  const mySchedules = schedules.filter((s) => {
    const assignedId = String(s?.assignedUser?.id || s?.assignedUser?._id || '');
    return assignedId && assignedId === String(user?.id || user?._id || '');
  });
  const mySchedulesOnSelectedDate = selectedScheduleDate
    ? mySchedules.filter((s) => s.eventDate === selectedScheduleDate)
    : [];

  return (
    <SafeAreaProvider>
      <LinearGradient colors={['#05070d', '#0b1220', '#111827']} style={styles.gradientBackground}>
        <SafeAreaView style={styles.container}>
          <ScrollView contentContainerStyle={styles.padding}>
        {tab === TABS.SALA && (
          <>
            <Text style={styles.header}>👥 {currentGroup.name}</Text>
            <View style={styles.card}>
              <Text style={styles.cardSubtitle}>📌 Código</Text>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#0f62fe', marginBottom: 12 }}>
                {currentGroup.code}
              </Text>
              <Text style={styles.cardSubtitle}>Você é</Text>
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#e5e7eb', marginBottom: 16 }}>
                {membership?.role === 'admin' ? '👮 Administrador' : '👤 Membro'}
              </Text>
            </View>

            <Text style={[styles.header, { marginTop: 20 }]}>👨‍👩‍👧‍👦 Membros ({groupUsers.length})</Text>
            {groupUsers.map((member, idx) => (
              <View
                key={member._id || member.id || idx}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 14,
                  backgroundColor: '#1a2236',
                  borderRadius: 12,
                  paddingVertical: 12,
                  paddingHorizontal: 18,
                  shadowColor: '#000',
                  shadowOpacity: 0.10,
                  shadowRadius: 6,
                  shadowOffset: { width: 0, height: 2 },
                  justifyContent: 'space-between',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{
                    width: 36, height: 36, borderRadius: 18, backgroundColor: '#232b44',
                    alignItems: 'center', justifyContent: 'center', marginRight: 14,
                  }}>
                    <Text style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: 18 }}>
                      {member.name?.[0]?.toUpperCase() || 'U'}
                    </Text>
                  </View>
                  <View>
                    <Text style={{ fontWeight: 'bold', fontSize: 16, color: '#f1f5f9', marginBottom: 2 }}>
                      {member.name}
                    </Text>
                    <View
                      style={{
                        backgroundColor: member.role === 'admin' ? '#ef4444' : '#2563eb',
                        borderRadius: 8,
                        paddingHorizontal: 12,
                        paddingVertical: 2,
                        alignSelf: 'flex-start',
                        marginTop: 2,
                      }}
                    >
                      <Text
                        style={{
                          color: '#fff',
                          fontWeight: '700',
                          fontSize: 13,
                          fontStyle: member.role === 'admin' ? 'normal' : 'italic',
                          letterSpacing: 0.2,
                        }}
                      >
                        {member.role === 'admin' ? 'Admin' : member.funcao || 'Membro'}
                      </Text>
                    </View>
                  </View>
                </View>
                {/* Botão Tornar Admin */}
                {/* Botão Tornar Admin */}
                {membership?.role === 'admin' && member.role !== 'admin' && (member._id || member.id) && (
                  <TouchableOpacity
                    style={{
                      backgroundColor: '#0f62fe',
                      borderRadius: 8,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      marginLeft: 10,
                    }}
                    onPress={() => handleUpdateUserRole(member._id || member.id, 'admin')}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Tornar Admin</Text>
                  </TouchableOpacity>
                )}
                {/* Botão Tornar Membro */}
                {membership?.role === 'admin' && member.role === 'admin' && (member._id || member.id) && (member._id || member.id) !== (user?._id || user?.id) && (
                  <TouchableOpacity
                    style={{
                      backgroundColor: '#334155',
                      borderRadius: 8,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      marginLeft: 10,
                    }}
                    onPress={() => handleUpdateUserRole(member._id || member.id, 'member')}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Tornar Membro</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </>
        )}

        {tab === TABS.FUNCOES && (
          <>
            <Text style={styles.header}>🎪 Funções</Text>

            {membership?.role === 'admin' && (
              <TouchableOpacity
                style={styles.button}
                onPress={() => setShowNewRoleForm(!showNewRoleForm)}
              >
                <Text style={styles.buttonText}>➕ Nova Função</Text>
              </TouchableOpacity>
            )}

            {showNewRoleForm && (
              <View style={styles.card}>
                <TextInput
                  style={styles.input}
                  placeholder="Nome da função"
                  value={newRoleName}
                  onChangeText={handleNewRoleNameChange}
                  editable={!submitting}
                />
                <Text style={{ fontSize: 14, marginBottom: 8, color: '#94a3b8' }}>
                  Social Mídia = 📱 | Projeção = 💻 | Transmissão = 🖥️
                </Text>
                <TouchableOpacity style={styles.button} onPress={handleCreateRole} disabled={submitting}>
                  {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>✅ Criar</Text>}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.buttonSecondary]}
                  onPress={() => setShowNewRoleForm(false)}
                >
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {roles.map((role, index) => (
                <View
                  key={role.id || role._id || index}
                  style={{
                    width: '48%',
                    marginRight: index % 2 === 0 ? '4%' : 0,
                    marginBottom: 12,
                  }}
                >
                  <View style={styles.card}>
                    <Text style={{ fontSize: 32, marginBottom: 8 }}>{role.emoji}</Text>
                    <Text style={styles.cardTitle}>{role.name}</Text>
                    {membership?.role === 'admin' && (
                      <TouchableOpacity
                        style={[styles.button, styles.buttonDanger, { marginTop: 8 }]}
                        onPress={() => handleDeleteRole(role.id)}
                      >
                        <Text style={styles.buttonText}>🗑️</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {tab === TABS.ESCALAS && (
          <>
            <Text style={styles.header}>📅 Escalas</Text>
            <View style={styles.card}>
              <Text style={styles.cardSubtitle}>Minha disponibilidade por escala</Text>
              {selectedAvailabilitySchedule ? (
                <>
                  <Text style={{ color: '#cbd5e1', fontWeight: '600', marginTop: 6 }}>
                    {selectedAvailabilitySchedule.role?.emoji} {selectedAvailabilitySchedule.role?.name} • {selectedAvailabilitySchedule.shift}
                  </Text>
                  <Text style={{ color: '#94a3b8', marginTop: 4 }}>
                    Data: {formatDateBR(selectedAvailabilitySchedule.eventDate)}
                  </Text>
                </>
              ) : (
                <Text style={{ color: '#94a3b8', marginTop: 6 }}>
                  Selecione uma data com escala para definir disponibilidade.
                </Text>
              )}



            </View>

            {mySchedules.length > 0 && (
              <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: '#22c55e' }]}>
                <Text style={styles.cardTitle}>🔔 Aviso de Escala</Text>
                <Text style={styles.cardSubtitle}>
                  Você tem {mySchedules.length} escala(s) atribuída(s).
                </Text>
                {selectedScheduleDate && mySchedulesOnSelectedDate.length > 0 && (
                  <Text style={styles.cardSubtitle}>
                    Nesta data ({formatDateBR(selectedScheduleDate)}): {mySchedulesOnSelectedDate.length} escala(s).
                  </Text>
                )}
              </View>
            )}

            {membership?.role === 'admin' && (
              <TouchableOpacity style={styles.button} onPress={() => setShowNewScheduleForm(!showNewScheduleForm)}>
                <Text style={styles.buttonText}>{showNewScheduleForm ? 'Cancelar Nova Escala' : '➕ Nova Escala'}</Text>
              </TouchableOpacity>
            )}

            {membership?.role === 'admin' && showNewScheduleForm && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>➕ Nova Escala</Text>

                <Text style={styles.cardSubtitle}>📅 Data da escala</Text>
                <View style={{ marginBottom: 12, borderRadius: 12, overflow: 'hidden' }}>
                  <Calendar
                    theme={{
                      backgroundColor: '#111827',
                      calendarBackground: '#111827',
                      textSectionTitleColor: '#cbd5e1',
                      selectedDayBackgroundColor: '#0f62fe',
                      selectedDayTextColor: '#fff',
                      todayTextColor: '#0f62fe',
                      dayTextColor: '#e5e7eb',
                      textDisabledColor: '#334155',
                      monthTextColor: '#f1f5f9',
                      arrowColor: '#0f62fe',
                      textDayFontWeight: '600',
                      textMonthFontWeight: 'bold',
                      textDayHeaderFontWeight: '600',
                    }}
                    onDayPress={(day) => setNewScheduleDate(day.dateString)}
                    markedDates={newScheduleDate ? { [newScheduleDate]: { selected: true } } : {}}
                    enableSwipeMonths
                  />
                </View>

                <Text style={styles.cardSubtitle}>Selecionada</Text>
                <Text style={{ fontSize: 15, color: '#e5e7eb', marginBottom: 12, fontWeight: '600' }}>
                  {newScheduleDate ? formatDateBR(newScheduleDate) : 'Nenhuma data escolhida'}
                </Text>

                <Text style={styles.cardSubtitle}>⏰ Turno</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
                  {['Manhã', 'Tarde', 'Noite'].map((shift) => {
                    const active = newScheduleShift === shift;
                    return (
                      <TouchableOpacity
                        key={shift}
                        style={[
                          styles.dateButton,
                          { marginBottom: 8 },
                          active && styles.dateButtonActive,
                        ]}
                        onPress={() => setNewScheduleShift(shift)}
                      >
                        <Text style={[styles.dateButtonText, active && styles.dateButtonTextActive]}>{shift}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.cardSubtitle}>🎪 Função</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
                  {roles.map((role) => {
                    const active = newScheduleRoleId === role.id;
                    return (
                      <TouchableOpacity
                        key={role.id}
                        style={[
                          styles.dateButton,
                          { marginBottom: 8 },
                          active && styles.dateButtonActive,
                        ]}
                        onPress={() => setNewScheduleRoleId(role.id)}
                      >
                        <Text style={[styles.dateButtonText, active && styles.dateButtonTextActive]}>
                          {role.emoji} {role.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.cardSubtitle}>👤 Pessoa</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 }}>
                  {groupUsers.map((member) => {
                    const active = newScheduleAssignedUserId === member.id;
                    return (
                      <TouchableOpacity
                        key={member.id}
                        style={[
                          styles.dateButton,
                          { marginBottom: 8 },
                          active && styles.dateButtonActive,
                        ]}
                        onPress={() => setNewScheduleAssignedUserId(member.id)}
                      >
                        <Text style={[styles.dateButtonText, active && styles.dateButtonTextActive]}>
                          {member.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.cardSubtitle}>📝 Serviço</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nome do serviço"
                  placeholderTextColor="#7c8aa3"
                  value={newScheduleServiceName}
                  onChangeText={setNewScheduleServiceName}
                  editable={!submitting}
                />

                <Text style={styles.cardSubtitle}>📋 Observações</Text>
                <TextInput
                  style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
                  placeholder="Observações da escala"
                  placeholderTextColor="#7c8aa3"
                  value={newScheduleNotes}
                  onChangeText={setNewScheduleNotes}
                  editable={!submitting}
                  multiline
                />

                <TouchableOpacity style={styles.button} onPress={handleCreateSchedule} disabled={submitting}>
                  {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>✅ Criar Escala</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.buttonSecondary]}
                  onPress={() => setShowNewScheduleForm(false)}
                  disabled={submitting}
                >
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#94a3b8' }}>
              📆 Escolha a data:
            </Text>
            <View style={{ marginBottom: 16, borderRadius: 12, overflow: 'hidden' }}>
              <Calendar
                theme={{
                  backgroundColor: '#111827',
                  calendarBackground: '#111827',
                  textSectionTitleColor: '#cbd5e1',
                  selectedDayBackgroundColor: '#0f62fe',
                  selectedDayTextColor: '#fff',
                  todayTextColor: '#0f62fe',
                  dayTextColor: '#e5e7eb',
                  textDisabledColor: '#334155',
                  monthTextColor: '#f1f5f9',
                  arrowColor: '#0f62fe',
                  textDayFontWeight: '600',
                  textMonthFontWeight: 'bold',
                  textDayHeaderFontWeight: '600',
                  textDayFontSize: 15,
                  textMonthFontSize: 18,
                  textDayHeaderFontSize: 13,
                }}
                onDayPress={day => setSelectedScheduleDate(day.dateString)}
                markedDates={selectedScheduleDate ? { [selectedScheduleDate]: { selected: true } } : {}}
                minDate={uniqueDates.length > 0 ? uniqueDates[0] : undefined}
                maxDate={uniqueDates.length > 0 ? uniqueDates[uniqueDates.length - 1] : undefined}
                disableAllTouchEventsForDisabledDays={true}
                disabledByDefault={true}
                // Só habilita os dias que têm escala
                enableSwipeMonths={true}
                dayComponent={({ date, state }) => {
                  const isEnabled = uniqueDates.includes(date.dateString);
                  return (
                    <TouchableOpacity
                      disabled={!isEnabled}
                      onPress={() => isEnabled && setSelectedScheduleDate(date.dateString)}
                      style={{
                        backgroundColor:
                          selectedScheduleDate === date.dateString ? '#0f62fe' : 'transparent',
                        borderRadius: 999,
                        padding: 6,
                        opacity: isEnabled ? 1 : 0.3,
                      }}
                    >
                      <Text
                        style={{
                          color:
                            selectedScheduleDate === date.dateString
                              ? '#fff'
                              : isEnabled
                              ? '#e5e7eb'
                              : '#334155',
                          fontWeight: '600',
                          fontSize: 15,
                          textAlign: 'center',
                        }}
                      >
                        {date.day}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>

            {filteredSchedules.length === 0 ? (
              <View style={styles.card}>
                <Text style={{ textAlign: 'center', color: '#94a3b8' }}>📭 Nenhuma escala para esta data</Text>
              </View>
            ) : (
              filteredSchedules.map((schedule, idx) => {
                const availability = findAvailabilityBySchedule(schedule);
                const availabilityMeta = getAvailabilityMeta(availability);

                return (
                  <TouchableOpacity
                    key={schedule.id || schedule._id || idx}
                    style={styles.scheduleCard}
                    onPress={() => {
                      setSelectedSchedule(schedule);
                      setShowScheduleDetail(true);
                    }}
                  >
                    <View style={styles.flexRow}>
                      <Text style={styles.emojiBadge}>{schedule.role?.emoji}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{schedule.role?.name}</Text>
                        <Text style={styles.cardSubtitle}>👤 {schedule.assignedUser?.name}</Text>
                        <Text style={styles.cardSubtitle}>⏰ {schedule.shift}</Text>
                        <Text style={[styles.badge, availabilityMeta.style, { marginTop: 8 }]}>● {availabilityMeta.label}</Text>
                        {schedule.serviceName && (
                          <Text style={styles.cardSubtitle}>📝 {schedule.serviceName}</Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </>
        )}

        {tab === TABS.PERFIL && (
          <>
            <Text style={styles.header}>👤 Perfil</Text>

            <View style={styles.card}>
              <Text style={styles.cardSubtitle}>Nome</Text>
              <TextInput
                style={styles.input}
                value={profileName || user?.name}
                onChangeText={setProfileName}
                editable={!submitting}
              />
              <Text style={styles.cardSubtitle}>E-mail</Text>
              <TextInput
                style={styles.input}
                value={profileEmail || user?.email}
                onChangeText={setProfileEmail}
                editable={!submitting}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.button} onPress={handleUpdateProfile} disabled={submitting}>
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>💾 Salvar</Text>}
              </TouchableOpacity>
            </View>

            <View style={[styles.card, { marginTop: 20 }]}>
              <Text style={styles.cardTitle}>🔐 Alterar Senha</Text>
              <TextInput
                style={styles.input}
                placeholder="Senha atual"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                editable={!submitting}
              />
              <TextInput
                style={styles.input}
                placeholder="Nova senha"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                editable={!submitting}
              />
              <TouchableOpacity style={styles.button} onPress={handleChangePassword} disabled={submitting}>
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>✅ Alterar</Text>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={[styles.button, styles.buttonDanger, { marginTop: 20 }]} onPress={handleLogout}>
              <Text style={styles.buttonText}>🚪 Sair</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* TAB BAR */}
      <View style={styles.tabBar}>
        {Object.entries({ Sala: TABS.SALA, Funções: TABS.FUNCOES, Escalas: TABS.ESCALAS, Perfil: TABS.PERFIL }).map(
          ([label, tabName], idx) => (
            <TouchableOpacity
              key={tabName || idx}
              style={[styles.tabButton, tab === tabName && styles.tabButtonActive]}
              onPress={() => setTab(tabName)}
            >
              <Text style={[styles.tabButtonText, tab === tabName && styles.tabButtonTextActive]}>{label}</Text>
            </TouchableOpacity>
          )
        )}
      </View>

      {/* MODAL DETALHES ESCALA */}
      <Modal visible={showScheduleDetail} animationType="slide">
        <LinearGradient colors={['#05070d', '#0b1220', '#111827']} style={styles.gradientBackground}>
          <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.padding}>
            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary]}
              onPress={() => setShowScheduleDetail(false)}
            >
              <Text style={styles.buttonText}>← Voltar</Text>
            </TouchableOpacity>

            {selectedSchedule && (
              (() => {
                const availability = findAvailabilityBySchedule(selectedSchedule);
                const availabilityMeta = getAvailabilityMeta(availability);
                const myAvailabilityOnModal = getScheduleAvailabilityFromMembership(selectedSchedule?.id);

                return (
              <>
                <Text style={styles.header}>
                  {selectedSchedule.role?.emoji} {selectedSchedule.role?.name}
                </Text>

                <View style={styles.card}>
                  <Text style={styles.cardSubtitle}>👤 Pessoa</Text>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#e5e7eb', marginBottom: 12 }}>
                    {selectedSchedule.assignedUser?.name}
                  </Text>

                  <Text style={styles.cardSubtitle}>📅 Data</Text>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#e5e7eb', marginBottom: 12 }}>
                    {formatDateBR(selectedSchedule.eventDate)}
                  </Text>

                  <Text style={styles.cardSubtitle}>📍 Disponibilidade</Text>
                  <Text style={[styles.badge, availabilityMeta.style, { marginBottom: 12 }]}>● {availabilityMeta.label}</Text>



                  <Text style={styles.cardSubtitle}>⏰ Turno</Text>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: '#e5e7eb', marginBottom: 12 }}>
                    {selectedSchedule.shift}
                  </Text>

                  {selectedSchedule.serviceName && (
                    <>
                      <Text style={styles.cardSubtitle}>📝 Serviço</Text>
                      <Text style={{ fontSize: 16, fontWeight: '600', color: '#e5e7eb', marginBottom: 12 }}>
                        {selectedSchedule.serviceName}
                      </Text>
                    </>
                  )}

                  {selectedSchedule.notes && (
                    <>
                      <Text style={styles.cardSubtitle}>📋 Observações</Text>
                      <Text style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 12 }}>
                        {selectedSchedule.notes}
                      </Text>
                    </>
                  )}

                  {selectedSchedule.musicPhotoUrl && (
                    <>
                      <Text style={styles.cardSubtitle}>🎵 Foto de Música</Text>
                      <Text style={{ fontSize: 12, color: '#0f62fe', marginBottom: 12 }}>
                        {selectedSchedule.musicPhotoUrl}
                      </Text>
                    </>
                  )}

                  {selectedSchedule.attachmentUrl && (
                    <>
                      <Text style={styles.cardSubtitle}>📎 Anexo</Text>
                      <Text style={{ fontSize: 12, color: '#0f62fe', marginBottom: 12 }}>
                        {selectedSchedule.attachmentUrl}
                      </Text>
                    </>
                  )}
                </View>

                {membership?.role === 'admin' && selectedSchedule && (selectedSchedule.id || selectedSchedule._id) && (
                  <TouchableOpacity
                    style={[styles.button, styles.buttonDanger]}
                    onPress={() => {
                      const scheduleId = selectedSchedule.id || selectedSchedule._id;
                      Alert.alert('Confirmar', 'Deletar escala?', [
                        { text: 'Cancelar', style: 'cancel' },
                        {
                          text: 'Deletar',
                          style: 'destructive',
                          onPress: async () => {
                            try {
                              await api.delete(`/api/schedules/${scheduleId}`);
                              setShowScheduleDetail(false);
                              setTimeout(async () => {
                                await refreshData();
                                Alert.alert('Sucesso', 'Escala deletada');
                              }, 200);
                            } catch (err) {
                              let msg = 'Falha ao deletar';
                              if (err.response && err.response.data && err.response.data.error) {
                                msg = err.response.data.error;
                              } else if (err.message) {
                                msg = err.message;
                              }
                              Alert.alert('Erro', msg);
                            }
                          },
                        },
                      ]);
                    }}
                  >
                    <Text style={styles.buttonText}>🗑️ Deletar Escala</Text>
                  </TouchableOpacity>
                )}
              </>
                );
              })()

              )}
            </ScrollView>
          </SafeAreaView>
        </LinearGradient>
      </Modal>

          <StatusBar barStyle="light-content" backgroundColor="#05070d" />
        </SafeAreaView>
      </LinearGradient>
    </SafeAreaProvider>
  );
}
