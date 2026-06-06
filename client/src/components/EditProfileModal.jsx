import { useEffect, useState } from 'react';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

const emptyFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const EditProfileModal = ({
  errorMessage,
  isDeleting,
  isSaving,
  onClose,
  onDeleteProfile,
  onSaveProfile,
  open,
  profile,
}) => {
  const [formValues, setFormValues] = useState(emptyFormValues);
  const [showPassword, setShowPassword] = useState({
    password: false,
    confirmPassword: false,
    deletePassword: false,
  });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }

    setFormValues({
      firstName: profile?.firstName || '',
      lastName: profile?.lastName || '',
      email: profile?.email || '',
      password: '',
      confirmPassword: '',
    });
    setDeletePassword('');
    setLocalError('');
    setIsDeleteModalOpen(false);
  }, [open, profile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
  };

  const handlePasswordToggle = (fieldName) => {
    setShowPassword((currentState) => ({
      ...currentState,
      [fieldName]: !currentState[fieldName],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formValues.password !== formValues.confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    setLocalError('');
    const wasSuccessful = await onSaveProfile?.(formValues);

    if (wasSuccessful) {
      onClose();
    }
  };

  const handleClose = () => {
    if (isSaving || isDeleting) {
      return;
    }

    onClose();
  };

  const handleDeleteProfile = async (event) => {
    event.preventDefault();

    if (!deletePassword) {
      setLocalError('Enter your current password to delete your account.');
      return;
    }

    setLocalError('');
    await onDeleteProfile?.(deletePassword);
  };

  const passwordAdornment = (fieldName, label) => (
    <InputAdornment position="end">
      <IconButton
        edge="end"
        aria-label={showPassword[fieldName] ? `Hide ${label}` : `Show ${label}`}
        onClick={() => handlePasswordToggle(fieldName)}
        disabled={isSaving || isDeleting}
      >
        {showPassword[fieldName] ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h2">Edit Profile</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Update your account details.
          </Typography>
        </DialogTitle>

        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
            <Stack spacing={2}>
              {localError || errorMessage ? (
                <Alert severity="error">{localError || errorMessage}</Alert>
              ) : null}

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  label="First name"
                  name="firstName"
                  value={formValues.firstName}
                  onChange={handleChange}
                  required
                  fullWidth
                  autoComplete="given-name"
                  disabled={isSaving || isDeleting}
                />

                <TextField
                  label="Last name"
                  name="lastName"
                  value={formValues.lastName}
                  onChange={handleChange}
                  required
                  fullWidth
                  autoComplete="family-name"
                  disabled={isSaving || isDeleting}
                />
              </Stack>

              <TextField
                label="Email address"
                name="email"
                type="email"
                value={formValues.email}
                onChange={handleChange}
                required
                fullWidth
                autoComplete="email"
                disabled={isSaving || isDeleting}
              />

              <TextField
                label="New password"
                name="password"
                type={showPassword.password ? 'text' : 'password'}
                value={formValues.password}
                onChange={handleChange}
                fullWidth
                autoComplete="new-password"
                disabled={isSaving || isDeleting}
                helperText="Leave blank to keep your current password."
                InputProps={{
                  endAdornment: passwordAdornment('password', 'new password'),
                }}
              />

              <TextField
                label="Confirm new password"
                name="confirmPassword"
                type={showPassword.confirmPassword ? 'text' : 'password'}
                value={formValues.confirmPassword}
                onChange={handleChange}
                fullWidth
                autoComplete="new-password"
                disabled={isSaving || isDeleting}
                InputProps={{
                  endAdornment: passwordAdornment('confirmPassword', 'new password confirmation'),
                }}
              />

              <Button type="submit" variant="contained" color="secondary" fullWidth disabled={isSaving || isDeleting}>
                {isSaving ? 'Saving changes...' : 'Save Changes'}
              </Button>

              <Button
                type="button"
                variant="contained"
                color="error"
                fullWidth
                onClick={() => {
                  setLocalError('');
                  setIsDeleteModalOpen(true);
                }}
                disabled={isSaving || isDeleting}
              >
                Delete Profile
              </Button>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h2">Delete Profile</Typography>
        </DialogTitle>

        <Box component="form" onSubmit={handleDeleteProfile}>
          <DialogContent>
            <Stack spacing={2}>
              <Typography color="text.secondary">
                Enter your password in order to delete your account. Remember this action cannot be undone
              </Typography>

              {localError || errorMessage ? (
                <Alert severity="error">{localError || errorMessage}</Alert>
              ) : null}

              <TextField
                label="Current password"
                type={showPassword.deletePassword ? 'text' : 'password'}
                value={deletePassword}
                onChange={(event) => setDeletePassword(event.target.value)}
                required
                fullWidth
                autoComplete="current-password"
                disabled={isDeleting}
                InputProps={{
                  endAdornment: passwordAdornment('deletePassword', 'current password'),
                }}
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button type="button" onClick={() => setIsDeleteModalOpen(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="error" disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete Profile'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
};

export default EditProfileModal;
