import { useState } from 'react';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

const SignUpForm = ({ open, onClose, onSubmit }) => {
  const [formValues, setFormValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState({
    password: false,
    confirmPassword: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setFormValues({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    });
    setShowPassword({
      password: false,
      confirmPassword: false,
    });
  };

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

    if (!onSubmit) {
      return;
    }

    setIsSubmitting(true);

    try {
      const wasSuccessful = await onSubmit(formValues);

      if (wasSuccessful) {
        resetForm();
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) {
      return;
    }

    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ pb: 1 }}>
        <Typography variant="h2">Sign up</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Create your new account.
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Box component="form" onSubmit={handleSubmit} sx={{ pt: 1 }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="First Name"
                name="firstName"
                value={formValues.firstName}
                onChange={handleChange}
                required
                fullWidth
                autoComplete="given-name"
                disabled={isSubmitting}
              />

              <TextField
                label="Last Name"
                name="lastName"
                value={formValues.lastName}
                onChange={handleChange}
                required
                fullWidth
                autoComplete="family-name"
                disabled={isSubmitting}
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
              disabled={isSubmitting}
            />

            <TextField
              label="Password"
              name="password"
              type={showPassword.password ? 'text' : 'password'}
              value={formValues.password}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="new-password"
              disabled={isSubmitting}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => handlePasswordToggle('password')}
                      edge="end"
                      aria-label={showPassword.password ? 'Hide password' : 'Show password'}
                      disabled={isSubmitting}
                    >
                      {showPassword.password ? (
                        <VisibilityOffRoundedIcon />
                      ) : (
                        <VisibilityRoundedIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              label="Confirm password"
              name="confirmPassword"
              type={showPassword.confirmPassword ? 'text' : 'password'}
              value={formValues.confirmPassword}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="new-password"
              disabled={isSubmitting}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => handlePasswordToggle('confirmPassword')}
                      edge="end"
                      aria-label={
                        showPassword.confirmPassword ? 'Hide password confirmation' : 'Show password confirmation'
                      }
                      disabled={isSubmitting}
                    >
                      {showPassword.confirmPassword ? (
                        <VisibilityOffRoundedIcon />
                      ) : (
                        <VisibilityRoundedIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button type="submit" variant="contained" color="primary" fullWidth disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default SignUpForm;
