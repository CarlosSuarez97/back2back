import LibraryBooksRoundedIcon from '@mui/icons-material/LibraryBooksRounded';
import {
  Box,
  Container,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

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

const libraryPanels = [
  {
    title: 'Library list placeholder',
    description:
      'Your saved games will appear here after the library endpoint is connected and returning backlog entries.',
  },
  {
    title: 'Status filters placeholder',
    description:
      'Filtering controls for not started, playing, and finished titles will render here once library interactions are wired up.',
  },
  {
    title: 'Pagination and sorting placeholder',
    description:
      'Sorting options, pagination, and any future quick actions will be displayed here after the full library flow is implemented.',
  },
];

const GameLibrary = () => {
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
            <Stack spacing={2}>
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
                <LibraryBooksRoundedIcon />
              </Box>
              <Box>
                <Typography variant="h2" gutterBottom>
                  Games Library
                </Typography>
                <Typography color="text.secondary">
                  This page is set up for backlog management and will display real library data
                  once the relevant endpoints are connected.
                </Typography>
              </Box>
            </Stack>
          </Paper>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.35fr 0.85fr' },
              gap: 2,
            }}
          >
            <Paper
              elevation={0}
              sx={(theme) => ({
                ...surfaceStyles(theme),
                p: { xs: 2.5, sm: 3 },
                borderRadius: 6,
                minHeight: 320,
              })}
            >
              <Stack spacing={1.5}>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {libraryPanels[0].title}
                </Typography>
                <Typography color="text.secondary">{libraryPanels[0].description}</Typography>
              </Stack>
            </Paper>

            <Stack spacing={2}>
              {libraryPanels.slice(1).map((panel) => (
                <Paper
                  key={panel.title}
                  elevation={0}
                  sx={(theme) => ({
                    ...surfaceStyles(theme),
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: 6,
                    minHeight: 149,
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
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default GameLibrary;
