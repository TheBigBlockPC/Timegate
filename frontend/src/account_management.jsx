import * as React from 'react';
import { getJWT } from './state'

import { get_checkins, get_users } from './api';

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import ArchiveIcon from '@mui/icons-material/Archive';
import BlockIcon from '@mui/icons-material/Block';
import LockResetIcon from '@mui/icons-material/LockReset';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

function AccountModal({open,onClose,action}){
    const [role, setRole] = React.useState("");
    const [card, setCard] = React.useState("");
    const roles = ["Azubi","Ausbilder","Admin"]
    const cards = ["1","2","3","4"]
    React.useEffect(()=>{
        setRole("")
        setCard("")
    },[open])
    return <Modal
    open={open}
    onClose={onClose}
    aria-labelledby="modal-modal-title"
    aria-describedby="modal-modal-description"
    >
        <Box sx={style}>
            <Typography id="modal-modal-title" variant="h6" component="h2">
                {"Profil "+action}
            </Typography>
            <Stack spacing={2} direction="column">
                <TextField label="Name" variant="outlined" />
                <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Rolle</InputLabel>
                    <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    value={role}
                    label="Age"
                    onChange={event=>{setRole(event.target.value)}}
                    >
                    {roles.map((role_entry) => (
                        <MenuItem value={role_entry}>{role_entry}</MenuItem>
                    ))}
                    </Select>
                </FormControl>
                <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Karte</InputLabel>
                    <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    value={card}
                    label="Age"
                    onChange={event=>{setCard(event.target.value)}}
                    >
                    {cards.map((card_entry) => (
                        <MenuItem value={card_entry}>{card_entry}</MenuItem>
                    ))}
                    </Select>
                </FormControl>
                <Stack spacing={2} direction="row">
                    <Button variant="outlined" onClick={()=>{onClose()}}>
                        Abbrechen
                    </Button>
                    <Button variant="contained" onClick={()=>{}}>
                        Bestätigen
                    </Button>
                </Stack>
            </Stack>
        </Box>
    </Modal>
}

export function AccountManagement(){
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    return <>
    <Stack spacing={2} direction="column">
        <Stack spacing={2} direction="row">
            <Button variant="contained" onClick={()=>{}}>
                Neues Profil
            </Button>
        </Stack>
        <StyledTable headers={["Name","Rolle","Aktionen"]}>
            <StyledTableRow>
                <StyledTableCell align="center">
                    Test
                </StyledTableCell>
                <StyledTableCell align="center">
                    N/A
                </StyledTableCell>
                <StyledTableCell align="center">
                    <IconButton>
                        <EditIcon />
                    </IconButton>
                    <IconButton>
                        <LockResetIcon />
                    </IconButton>
                    <IconButton>
                        <ArchiveIcon />
                    </IconButton>
                    <IconButton>
                        <BlockIcon />
                    </IconButton>
                </StyledTableCell>
            </StyledTableRow>
        </StyledTable>
        <Button onClick={handleOpen}>Open modal</Button>
    </Stack>
    <AccountModal open={open} onClose={handleClose}></AccountModal>
    </>
}