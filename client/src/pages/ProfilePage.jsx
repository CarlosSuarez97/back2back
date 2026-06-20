import { useEffect, useState } from 'react';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import EditProfileModal from '../components/EditProfileModal';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const pageBackground = (theme) => ({
  minHeight: '100vh',
  backgroundColor: theme.palette.background.default,
  backgroundImage:
    theme.palette.mode === 'light'
      ? 'linear-gradient(rgba(167, 148, 242, 0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(130, 102, 237, 0.10) 1px, transparent 1px), radial-gradient(circle at top, rgba(255,255,255,0.94), rgba(246,241,228,0.88) 48%, rgba(237,228,255,0.72) 100%)'
      : 'linear-gradient(rgba(115, 87, 218, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(115, 87, 218, 0.12) 1px, transparent 1px), radial-gradient(circle at top, rgba(71,53,129,0.45), rgba(18,15,30,0.96) 62%)',
  backgroundSize: '32px 32px, 32px 32px, 100% 100%',
});

const surfaceStyles = (theme) => ({
  border: `1px solid ${
    theme.palette.mode === 'light' ? 'rgba(34, 27, 55, 0.12)' : 'rgba(255, 255, 255, 0.08)'
  }`,
  boxShadow:
    theme.palette.mode === 'light'
      ? '0 20px 52px rgba(70, 39, 131, 0.12)'
      : '0 22px 60px rgba(5, 0, 20, 0.34)',
});

const profilePanels = [
  {
    title: 'Preferences placeholder',
    description:
      'Theme choices, account preferences, and future user settings will live in this section after the settings flow is wired in.',
  },
  {
    title: 'Activity summary placeholder',
    description:
      'Gameplay habits, totals, and other player-facing insights will show here once profile analytics are available.',
  },
];

const formatProfileDate = (dateValue) => {
  if (!dateValue) {
    return 'No games added yet';
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable';
  }

  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

const getProfileName = (profile) => {
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ').trim();

  return fullName || 'Name unavailable';
};

const ProfilePage = ({ onProfileDeleted, onProfileUpdated, onSessionExpired }) => {
  const [profile, setProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editProfileError, setEditProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isDeletingProfile, setIsDeletingProfile] = useState(false);
  const [toastState, setToastState] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const profileItems = [
    {
      label: 'Name',
      value: getProfileName(profile),
    },
    {
      label: 'Email',
      value: profile?.email || 'Email unavailable',
    },
    {
      label: 'Joined',
      value: formatProfileDate(profile?.joinedAt),
    },
    {
      label: 'Last game added',
      value: formatProfileDate(profile?.lastGameAddedAt),
    },
  ];

  const showToast = (message, severity = 'success') => {
    setToastState({
      open: true,
      message,
      severity,
    });
  };

  const loadProfile = async () => {
    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      onSessionExpired?.();
      setIsLoadingProfile(false);
      setProfileError('Please log in again to load your profile.');
      return;
    }

    try {
      setIsLoadingProfile(true);
      setProfileError('');

      const response = await fetch(`${apiBaseUrl}/api/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          onSessionExpired?.();
          return;
        }

        throw new Error(responseData.message || 'Unable to load your profile.');
      }

      setProfile(responseData.profile);
    } catch (error) {
      setProfile(null);
      setProfileError(error.message || 'Unable to load your profile.');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async (formValues) => {
    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      onSessionExpired?.();
      setEditProfileError('Please log in again to update your profile.');
      return false;
    }

    try {
      setIsSavingProfile(true);
      setEditProfileError('');

      const response = await fetch(`${apiBaseUrl}/api/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formValues),
      });
      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          onSessionExpired?.();
          return false;
        }

        throw new Error(responseData.message || 'Unable to update your profile.');
      }

      window.localStorage.setItem('back2back-token', responseData.token);
      window.localStorage.setItem('back2back-user', JSON.stringify(responseData.user));
      onProfileUpdated?.(responseData.user);
      await loadProfile();
      showToast(responseData.message || 'Profile updated.');
      return true;
    } catch (error) {
      setEditProfileError(error.message || 'Unable to update your profile.');
      return false;
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteProfile = async (password) => {
    const token = window.localStorage.getItem('back2back-token');

    if (!token) {
      onSessionExpired?.();
      setEditProfileError('Please log in again to delete your profile.');
      return false;
    }

    try {
      setIsDeletingProfile(true);
      setEditProfileError('');

      const response = await fetch(`${apiBaseUrl}/api/profile`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password }),
      });
      const responseData = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          onSessionExpired?.();
          return false;
        }

        throw new Error(responseData.message || 'Unable to delete your profile.');
      }

      onProfileDeleted?.();
      return true;
    } catch (error) {
      setEditProfileError(error.message || 'Unable to delete your profile.');
      return false;
    } finally {
      setIsDeletingProfile(false);
    }
  };

  const handleCloseToast = (_, reason) => {
    if (reason === 'clickaway') {
      return;
    }

    setToastState((currentToast) => ({
      ...currentToast,
      open: false,
    }));
  };

  return (
    <Box sx={pageBackground}>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, sm: 3.5, md: 4.5 } }}>
        <Stack spacing={{ xs: 2, sm: 2.5, md: 3 }}>
          <Paper
            elevation={0}
            sx={(theme) => ({
              ...surfaceStyles(theme),
              p: { xs: 2.5, sm: 3, md: 4 },
              borderRadius: 6,
              background:
                theme.palette.mode === 'light'
                  ? 'linear-gradient(160deg, rgba(255,255,255,0.92), rgba(245,236,255,0.86))'
                  : 'linear-gradient(160deg, rgba(43,35,68,0.95), rgba(22,18,36,0.92))',
            })}
          >
            <Stack spacing={3}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '16px',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#fff',
                    background:
                      'linear-gradient(135deg, rgba(130, 102, 237, 0.98), rgba(167, 148, 242, 0.95))',
                  }}
                >
                  <PersonRoundedIcon />
                </Box>
                <Box>
                  <Typography variant="h2" gutterBottom>
                    Profile
                  </Typography>
                  <Typography color="text.secondary">
                    Your account basics and library activity.
                  </Typography>
                </Box>
              </Stack>

              {isLoadingProfile ? (
                <Typography color="text.secondary">Loading your profile...</Typography>
              ) : null}

              {!isLoadingProfile && profileError ? (
                <Alert severity="error">{profileError}</Alert>
              ) : null}

              {!isLoadingProfile && !profileError ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: 'repeat(2, minmax(0, 1fr))',
                    },
                    gap: 1.5,
                  }}
                >
                  {profileItems.map((item) => (
                    <Paper
                      key={item.label}
                      elevation={0}
                      sx={(theme) => ({
                        p: 2,
                        borderRadius: 4,
                        backgroundColor:
                          theme.palette.mode === 'light'
                            ? 'rgba(255, 255, 255, 0.62)'
                            : 'rgba(255, 255, 255, 0.06)',
                        border: `1px solid ${
                          theme.palette.mode === 'light'
                            ? 'rgba(34, 27, 55, 0.10)'
                            : 'rgba(255, 255, 255, 0.08)'
                        }`,
                      })}
                    >
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 800 }}>
                        {item.label}
                      </Typography>
                      <Typography sx={{ mt: 0.5, fontWeight: 800, overflowWrap: 'anywhere' }}>
                        {item.value}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              ) : null}

              <Box sx={{ display: 'flex', justifyContent: { xs: 'stretch', sm: 'flex-end' } }}>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => {
                    setEditProfileError('');
                    setIsEditModalOpen(true);
                  }}
                  disabled={isLoadingProfile || Boolean(profileError)}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Edit Profile
                </Button>
              </Box>
            </Stack>
          </Paper>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(2, minmax(0, 1fr))',
                xl: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 2,
            }}
          >
            {profilePanels.map((panel) => (
              <Paper
                key={panel.title}
                elevation={0}
                sx={(theme) => ({
                  ...surfaceStyles(theme),
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: 6,
                  minHeight: { xs: 'auto', xl: 220 },
                })}
              >
                <Stack spacing={1.5}>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    {panel.title}
                  </Typography>
                  <Typography color="text.secondary">{panel.description}</Typography>
                </Stack>
              </Paper>
            ))}
          </Box>
        </Stack>
      </Container>

      <EditProfileModal
        errorMessage={editProfileError}
        isDeleting={isDeletingProfile}
        isSaving={isSavingProfile}
        onClose={() => setIsEditModalOpen(false)}
        onDeleteProfile={handleDeleteProfile}
        onSaveProfile={handleSaveProfile}
        open={isEditModalOpen}
        profile={profile}
      />

      <Snackbar
        open={toastState.open}
        autoHideDuration={3500}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseToast}
          severity={toastState.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toastState.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProfilePage;
