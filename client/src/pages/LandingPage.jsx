import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

const actionCards = [
  {
    title: 'Log in',
    description: 'Get back into action!',
    variant: 'contained',
  },
  {
    title: 'Sign up',
    description: 'Start managing your library!',
    variant: 'outlined',
  },
];

const landingBackground = (theme) => ({
  minHeight: '100vh',
  backgroundColor: theme.palette.background.default,
  backgroundImage:
    theme.palette.mode === 'light'
      ? 'linear-gradient(rgba(167, 148, 242, 0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(130, 102, 237, 0.10) 1px, transparent 1px), radial-gradient(circle at top, rgba(255,255,255,0.9), rgba(246,241,228,0.88) 48%, rgba(237,228,255,0.7) 100%)'
      : 'linear-gradient(rgba(115, 87, 218, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(115, 87, 218, 0.12) 1px, transparent 1px), radial-gradient(circle at top, rgba(71,53,129,0.45), rgba(18,15,30,0.96) 62%)',
  backgroundSize: '32px 32px, 32px 32px, 100% 100%',
});

const panelBorder = (theme) => ({
  border: `2px solid ${
    theme.palette.mode === 'light' ? 'rgba(34, 27, 55, 0.16)' : 'rgba(255, 255, 255, 0.10)'
  }`,
  boxShadow:
    theme.palette.mode === 'light'
      ? '0 20px 60px rgba(70, 39, 131, 0.16)'
      : '0 24px 72px rgba(5, 0, 20, 0.45)',
});

const LandingPage = ({ mode, onToggleMode }) => {
  return (
    <Box sx={landingBackground}>
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 3, sm: 5, md: 7 },
        }}
      >
        <Stack spacing={{ xs: 3, sm: 4 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >

            <Button
              onClick={onToggleMode}
              variant="text"
              color="inherit"
              startIcon={mode === 'light' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
              aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
              sx={{
                minHeight: 44,
                px: 1.5,
                color: 'text.primary',
              }}
            >
              {mode === 'light' ? 'Dark mode' : 'Light mode'}
            </Button>
          </Stack>

          <Paper
            elevation={0}
            sx={(theme) => ({
              ...panelBorder(theme),
              position: 'relative',
              overflow: 'hidden',
              p: { xs: 2, sm: 3, md: 5 },
            })}
          >
            <Box
              sx={(theme) => ({
                position: 'absolute',
                inset: 0,
                background:
                  theme.palette.mode === 'light'
                    ? 'linear-gradient(135deg, rgba(167, 148, 242, 0.16), rgba(255,255,255,0) 35%, rgba(130, 102, 237, 0.08) 100%)'
                    : 'linear-gradient(135deg, rgba(89, 52, 231, 0.24), rgba(255,255,255,0) 35%, rgba(62, 25, 207, 0.10) 100%)',
              })}
            />

            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={{ xs: 2.5, md: 4 }}
              alignItems="stretch"
              sx={{ position: 'relative' }}
            >
              <Paper
                elevation={0}
                sx={(theme) => ({
                  ...panelBorder(theme),
                  flex: { xs: '1 1 auto', md: 1.35 },
                  p: { xs: 2.5, sm: 3, md: 4 },
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  minHeight: { xs: 320, sm: 360, md: 420 },
                })}
              >
                <Stack spacing={3}>
                  <Box
                    component="img"
                    src="/back_2_back_logo.svg"
                    alt="Back2Back logo"
                    sx={{
                      width: '100%',
                      maxWidth: 360,
                      alignSelf: { xs: 'center', md: 'flex-start' },
                      filter: mode === 'dark' ? 'drop-shadow(0 18px 22px rgba(0,0,0,0.25))' : 'none',
                    }}
                  />

                  <Stack spacing={1.5}>
                    <Typography variant="h2">
                      Catch up and play all the games you love in the process
                    </Typography>
                  </Stack>
                </Stack>
              </Paper>

              <Stack
                spacing={2}
                sx={{
                  flex: { xs: '1 1 auto', md: 0.72 },
                  justifyContent: 'center',
                }}
              >
                {actionCards.map((action, index) => (
                  <Paper
                    key={action.title}
                    elevation={0}
                    sx={(theme) => ({
                      ...panelBorder(theme),
                      p: { xs: 2.25, sm: 2.5, md: 3 },
                    })}
                  >
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="h2" gutterBottom>
                          {action.title}
                        </Typography>
                        <Typography color="text.secondary">
                          {action.description}
                        </Typography>
                      </Box>

                      <Button
                        variant={action.variant}
                        color={index === 0 ? 'secondary' : 'primary'}
                        endIcon={<ArrowForwardRoundedIcon />}
                        fullWidth
                      >
                        {action.title}
                      </Button>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            </Stack>

            <Divider
              sx={{
                my: { xs: 3, md: 4 },
                opacity: 0.45,
              }}
            />
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
};

export default LandingPage;
