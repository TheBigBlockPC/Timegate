const Ajv = require("ajv");
const ajv = new Ajv(); // Options can be passed here if needed
let paths = {}

let error_schema = {
    type: "object",
    properties: {
        error: {
            type:"string"
        }
    }
}

function build_swagger_doc(
    tag,sumary,description,input_schema,output_schema,authenticate
){
    return {
        tags: [tag],
        sumary: sumary,
        description: ((typeof description == "undefined") ? sumary : description),
        requestBody: ((typeof input_schema == "undefined") ? undefined : {
            required: true,
            content: {
                "application/json": {
                    schema: input_schema
                }
            }
        }),
        security: authenticate ? [
            {
                "bearerAuth": []
            }
        ]:undefined,
        responses:{
            "200":{
                content: {
                    "application/json": {
                        schema: output_schema
                    }
                }
            },
            "401": authenticate ? {
                content: {
                    "application/json": {
                        schema: error_schema
                    }
                }
            } : undefined
        }
    }
}

function build_validation_middleware(input_validator,authenticate){
    return (req,res,next) => {
        let body = req.body
        if(authenticate){
            const authHeader = req.headers['authorization']
            if (!authHeader) {
                return res.status(401).json({ error: 'Authorization header is missing' });
            }
            const token = authHeader.split(' ')[1]; // Extract token (e.g., "Bearer <token>")
            if (!token) {
                return res.status(401).json({ error: 'Token is missing' });
            }
            req.token = token
        }
        if((typeof input_validator == "undefined")){
            next()
            return
        };
        const valid = input_validator(body)
        if(valid){
            next();
        }else{
            res.status(400).json(input_validator.errors)
        }
    }
}

function validated_post(app, path, sumary, description, tag, input_schema, output_schema, authenticate=false, middlewarres=[], callback){
    paths[path] = {
        "post":build_swagger_doc(tag,sumary,description,input_schema,output_schema,authenticate)
    }
    const validate = ajv.compile(input_schema);
    app.post(path,build_validation_middleware(validate,authenticate),...middlewarres,callback)
}

function documented_get(app, path, sumary, description, tag, output_schema, authenticate=false, middlewarres=[], callback){
    paths[path] = {
        "get":build_swagger_doc(tag,sumary,description,undefined,output_schema,authenticate)
    }
    app.get(path,build_validation_middleware(undefined,authenticate),...middlewarres,callback)
}


function get_documentation(){
    return paths
}

module.exports = {
    validated_post,
    documented_get,
    get_documentation
}