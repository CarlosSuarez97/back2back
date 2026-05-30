import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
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

const placeholderSections = [
  {
    title: 'Search input placeholder',
    description:
      'The game search bar and debounce flow will appear here once the search endpoint is wired to the front end.',
  },
  {
    title: 'Search results placeholder',
    description:
      'Matching games, platforms, release years, and summaries will populate in this section after live IGDB-backed results are connected.',
  },
  {
    title: 'Selected game details placeholder',
    description:
      'Expanded game information and add-to-backlog actions will render here when the detail and backlog endpoints are ready.',
  },
];

const SearchPage = () => {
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
                <SearchRoundedIcon />
              </Box>
              <Box>
                <Typography variant="h2" gutterBottom>
                  Find Games
                </Typography>
                <Typography color="text.secondary">
                  This page is ready for the search experience and will show live data once the
                  game-search endpoints are connected.
                </Typography>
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
            {placeholderSections.map((section) => (
              <Paper
                key={section.title}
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
                    {section.title}
                  </Typography>
                  <Typography color="text.secondary">{section.description}</Typography>
                </Stack>
              </Paper>
            ))}
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default SearchPage;
