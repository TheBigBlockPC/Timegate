import * as React from 'react';
import { getJWT } from './state'

import {StyledTable,StyledTableCell,StyledTableRow} from './StyledTable'

import {get_archived_users,set_user_archived} from "./api"

import UnarchiveIcon from '@mui/icons-material/Unarchive';
import IconButton from '@mui/material/IconButton';

import InfoIcon from '@mui/icons-material/Info';

import Stack from '@mui/material/Stack';
import {Export} from "./export"

import Box from '@mui/material/Box';

async function load_table(setRows){
    let JWT = getJWT()
    let users = await get_archived_users(JWT)
    if(!users) return
    setRows(users)
}

export function Archive(){
    const [selectedName, setSelectedName] = React.useState(null)
    const [selectedUid, setSelectedUid] = React.useState(null)
    const [rows, setRows] = React.useState([])
    React.useEffect(()=>{
        load_table(setRows)
    },[])
    return <Stack spacing={2} direction="column">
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
                        <IconButton onClick={()=>{
                            setSelectedName(row.Name)
                            setSelectedUid(row.UserID)
                        }}>
                            <InfoIcon />
                        </IconButton>
                        <IconButton onClick={async ()=>{
                            let JWT = getJWT()
                            await set_user_archived(JWT,row.UserID,false)
                            load_table(setRows)
                        }}>
                            <UnarchiveIcon/>
                        </IconButton>
                    </StyledTableCell>
                </StyledTableRow>
            ))}
        </StyledTable>
        <Box
        sx={{
            borderRadius: 1,
            bgcolor: 'action.hover',
        }}
        >
            <Stack spacing={2} direction="column">
                {(selectedName != null) ? <Export name={selectedName} uid={selectedUid}></Export> : undefined}
            </Stack>
        </Box>
    </Stack>
}