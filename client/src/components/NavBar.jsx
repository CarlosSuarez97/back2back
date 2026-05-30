import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import {
  AppBar,
  Box,
  Button,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState } from 'react';

const navSurfaceStyles = (theme) => ({
  backgroundColor:
    theme.palette.mode === 'light' ? 'rgba(255, 252, 245, 0.84)' : 'rgba(29, 24, 46, 0.86)',
  border: `1px solid ${
    theme.palette.mode === 'light' ? 'rgba(34, 27, 55, 0.12)' : 'rgba(255, 255, 255, 0.08)'
  }`,
  boxShadow:
    theme.palette.mode === 'light'
      ? '0 18px 36px rgba(70, 39, 131, 0.10)'
      : '0 18px 40px rgba(7, 3, 20, 0.36)',
  backdropFilter: 'blur(14px)',
});

const NavBar = ({ currentPage, navItems, onNavigate, onLogout }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [menuAnchor, setMenuAnchor] = useState(null);

  const handleOpenMenu = (event) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
  };

  const handleNavigate = (pageKey) => {
    onNavigate(pageKey);
    handleCloseMenu();
  };

  const handleLogout = () => {
    onLogout();
    handleCloseMenu();
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="transparent"
      sx={{
        px: { xs: 1.5, sm: 2.5, md: 3.5 },
        pt: { xs: 1.5, sm: 2 },
      }}
    >
      <Toolbar
        disableGutters
        sx={(currentTheme) => ({
          ...navSurfaceStyles(currentTheme),
          minHeight: { xs: 70, md: 84 },
          px: { xs: 1.5, sm: 2.25, md: 3 },
          borderRadius: '28px',
          justifyContent: 'space-between',
          gap: 2,
        })}
      >
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '14px',
              display: 'grid',
              placeItems: 'center',
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            <SportsEsportsRoundedIcon />
          </Box>

          <Box sx={{ minWidth: 0 }}>
          </Box>
        </Stack>

        {isMobile ? (
          <>
            <IconButton
              color="inherit"
              aria-label="Open navigation menu"
              onClick={handleOpenMenu}
              sx={{
                width: 46,
                height: 46,
                borderRadius: '16px',
                border: `1px solid ${
                  theme.palette.mode === 'light'
                    ? 'rgba(34, 27, 55, 0.10)'
                    : 'rgba(255, 255, 255, 0.10)'
                }`,
              }}
            >
              <MenuRoundedIcon />
            </IconButton>
            <Menu
              anchorEl={menuAnchor}
              open={Boolean(menuAnchor)}
              onClose={handleCloseMenu}
              PaperProps={{
                sx: {
                  mt: 1,
                  minWidth: 220,
                  borderRadius: '18px',
                },
              }}
            >
              {navItems.map((item) => (
                <MenuItem
                  key={item.key}
                  selected={currentPage === item.key}
                  onClick={() => handleNavigate(item.key)}
                >
                  <ListItemText>{item.label}</ListItemText>
                </MenuItem>
              ))}
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutRoundedIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Logout</ListItemText>
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, justifyContent: 'flex-end' }}>
            <Tabs
              value={currentPage}
              onChange={(_, newValue) => onNavigate(newValue)}
              textColor="secondary"
              indicatorColor="secondary"
              sx={{
                minHeight: 48,
                '& .MuiTab-root': {
                  minHeight: 48,
                  minWidth: 'auto',
                  px: 2,
                  fontWeight: 700,
                },
              }}
            >
              {navItems.map((item) => (
                <Tab key={item.key} label={item.label} value={item.key} />
              ))}
            </Tabs>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<LogoutRoundedIcon />}
              onClick={onLogout}
            >
              Logout
            </Button>
          </Stack>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default NavBar;
