import * as React from 'react';
import { getJWT } from './state'

import { get_card_aliases, create_user, get_users, edit_user, set_user_disable, reset_password, set_user_archived } from './api';

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import ArchiveIcon from '@mui/icons-material/Archive';
import LockResetIcon from '@mui/icons-material/LockReset';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Tooltip from '@mui/material/Tooltip';
import PersonOffOutlinedIcon from '@mui/icons-material/PersonOffOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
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

function AccountModal({open,onClose,edit,onSubmit,name_val,role_val}){
    const [role, setRole] = React.useState("");
    const [card, setCard] = React.useState("");
    const [name, setName] = React.useState("");
    const roles = ["Azubi","Ausbilder","Admin"]
    const [cards, setCards] = React.useState([]);
    React.useEffect(()=>{
        let JWT = getJWT()
        setName(name_val)
        setRole(role_val)
        setCard("")
        let set_cards = async ()=>{
            let cards_response = await get_card_aliases(JWT)
            if(cards_response) {
                cards_response = cards_response.map(card => {return {text:card,value:card}})
                cards_response.push({text:"N/A",value:"null"})
                if(edit){
                    cards_response.push({text:"bestehende karte",value:"keep"})
                    setCard("keep")
                }
                setCards(cards_response)
            }
            //setCards(await )
        }
        set_cards()
    },[open])
    return <Modal
    open={open}
    onClose={onClose}
    aria-labelledby="modal-modal-title"
    aria-describedby="modal-modal-description"
    >
        <Box sx={style}>
            <Typography id="modal-modal-title" variant="h6" component="h2">
                {"Profil "+(edit ? "bearbeiten" : "erstellen")}
            </Typography>
            <Stack spacing={2} direction="column">
                <TextField label="Name" variant="outlined" onChange={val=>{setName(val.target.value)}} value={name}/>
                <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Rolle</InputLabel>
                    <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    value={role}
                    label="Rolle"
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
                    label="Karte"
                    onChange={event=>{setCard(event.target.value)}}
                    >
                    {cards.map((card_entry) => (
                        <MenuItem value={card_entry.value}>{card_entry.text}</MenuItem>
                    ))}
                    </Select>
                </FormControl>
                <Stack spacing={2} direction="row">
                    <Button variant="outlined" onClick={()=>{onClose()}}>
                        Abbrechen
                    </Button>
                    <Button variant="contained" onClick={()=>{onSubmit(name,role,card)}}>
                        Bestätigen
                    </Button>
                </Stack>
            </Stack>
        </Box>
    </Modal>
}


async function load_table(setRows){
    let JWT = getJWT()
    let users = await get_users(JWT)
    if(!users) return
    setRows(users)
}

export function AccountManagement(){
    const [edit, setEdit] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        setOpen(false);
        setName("")
        setRole("")
    }
    const [rows, setRows] = React.useState([])
    const [role, setRole] = React.useState("");
    const [name, setName] = React.useState("");
    const [selectedUid, setSelectedUid] = React.useState("");
    React.useEffect(()=>{
        load_table(setRows)
    },[])
    return <>
    <Stack spacing={2} direction="column">
        <Stack spacing={2} direction="row">
            <Button variant="contained" onClick={()=>{
                setEdit(false)
                handleOpen()
            }}>
                Neues Profil
            </Button>
        </Stack>
        <StyledTable headers={["Name","Rolle","Aktionen"]}>
            {rows.map((row) => (
                <StyledTableRow>
                    <StyledTableCell align="center">
                        {row.Name}
                    </StyledTableCell>
                    <StyledTableCell align="center">
                        {row.Role}
                    </StyledTableCell>
                    <StyledTableCell align="center">
                        <Tooltip title="bearbeiten">
                            <IconButton onClick={()=>{
                                setEdit(true)
                                setName(row.Name)
                                setRole(row.Role)
                                setSelectedUid(row.UserID)
                                handleOpen()
                            }}>
                                <EditIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Passwort zurücksetzen">
                            <IconButton onClick={()=>{
                                let JWT = getJWT()
                                reset_password(JWT,row.UserID)
                            }}>
                                <LockResetIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="archivieren">
                            <IconButton onClick={async ()=>{
                                let JWT = getJWT()
                                await set_user_archived(JWT,row.UserID,true)
                                load_table(setRows)
                            }}>
                                <ArchiveIcon />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={row.Disabled ? "aktivieren" : "deaktivieren"}>
                            <IconButton onClick={async ()=>{
                                let JWT = getJWT()
                                await set_user_disable(JWT,row.UserID,!row.Disabled)
                                load_table(setRows)
                            }}>
                                {row.Disabled ? <HowToRegOutlinedIcon /> : <PersonOffOutlinedIcon />}
                            </IconButton>
                        </Tooltip>
                    </StyledTableCell>
                </StyledTableRow>
            ))}
        </StyledTable>
    </Stack>
    <AccountModal open={open} onClose={handleClose} edit={edit} onSubmit={async (name,role,card)=>{
        let JWT = getJWT()
        if(edit){
            await edit_user(JWT,selectedUid,name,role,card)
        }else{
            await create_user(JWT,name,role,card)
        }
        
        handleClose()
        load_table(setRows)
    }} name_val={name} role_val={role}></AccountModal>
    </>
}