# MCU -> server
**GET** `/api/ping`:  
Returns: `status: 200`  
  
---
**POST** `/api/checkin`:  
body:
| field | function | type |
| - | - | - |
| `uid` | card ID | string
| `time` | UTC timestamp | int
example:  
``` json
{
    "uid":"ABCDEF01",
    "time":0
}
```  
Returns:  
| field | function | type |
| - | - | - |
| `checkin` | true if it's a checkin else it's false | bool
| `day_begin` | begin of day as unix time | int
example: 
``` json
{
    "checkin":true,
    "day_begin":12345678
}
```  