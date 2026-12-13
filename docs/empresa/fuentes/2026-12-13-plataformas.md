# Plataformas UE para el SaaS jurídico — investigación (consulta 2026-12-13)

> **Nota del coordinador (13/12/2026):** las fechas de Verifactu de este dossier (1-1-2027 y 1-7-2027) están superadas. El RDL 43/2026 aplazó la adaptación para hacerla coincidir con la factura electrónica obligatoria (RD 1007/2023, disposición final cuarta, en nuestra copia del BOE). Ver el plan, §19.


Método y límites (honestos): WebFetch quedó bloqueado por un gancho del entorno (context-mode); las páginas se leyeron
con `ctx_index` (descarga + búsqueda local) y WebSearch. Sin Firecrawl, como se pidió. No se leyó robots.txt de forma
explícita. **Scaleway: 403 en www.scaleway.com/en/pricing/managed-databases/ (anotado, no sorteado)**; sus precios
vienen solo de un resumen de WebSearch (secundario). Marcado `[ABIERTA]` = leí la página oficial indexada;
`[BÚSQUEDA]` = solo resumen de WebSearch, sin abrir la fuente oficial (verificar antes de contratar);
`[TERCERO]` = agregador no oficial. Netlify, Cloudflare, Clever Cloud, Hetzner y OVH se indexaron pero NO se
consultaron a fondo: pendiente.

## 1. Hosting web
| Proveedor | Regiones UE | Precio | Certificaciones / DPA | Notas |
|---|---|---|---|---|
| Vercel | Paris cdg1, Frankfurt fra1, Dublín dub1, Londres lhr1, Estocolmo arn1; **no Madrid** [ABIERTA https://vercel.com/docs/regions] | Pro: asiento desarrollador 20 USD/mes; SAML SSO 300 USD/mes (add-on en Pro); HIPAA BAA 350 USD/mes; Enterprise a medida [ABIERTA https://vercel.com/pricing] | SOC 2 Tipo 2, ISO 27001:2022 (certificado Schellman), EU-US DPF; DPA público, SCC [ABIERTA https://vercel.com/docs/security/compliance.md; DPA https://vercel.com/legal/dpa] | Empresa de EE. UU.: la residencia fija dónde corre la función, no elimina el riesgo CLOUD Act. Datos de la base viven fuera. |
| Netlify | no consultado | https://www.netlify.com/pricing/ indexada, sin leer | — | pendiente |
| Cloudflare | no consultado | https://www.cloudflare.com/plans/developer-platform/ indexada, sin leer | — | pendiente |
| Hetzner (DE/FI) | Núremberg, Falkenstein, Helsinki | CCX23 (4 vCPU dedicadas/16 GB) ~24,49 EUR/mes [TERCERO bitdoze/whtop; la web oficial https://www.hetzner.com/cloud/ muestra «dedicadas desde 36,99 EUR»; las fuentes discrepan] | ISO 27001 (no verificado aquí) | Solo IaaS: tú operas Postgres, copias, parches. |
| OVHcloud (FR) | UE | Postgres gestionado Business db1-15 (4 vCPU/15 GB/100 GB) ~0,88 USD/h ≈ 640 USD/mes [TERCERO sparecores; 2 nodos] | ISO 27001/27701, SOC 2 T2 citados [BÚSQUEDA]; HDS/SecNumCloud no confirmados | pgvector y pgvectorscale citados en https://www.ovhcloud.com/en/public-cloud/postgresql/ [BÚSQUEDA] |
| Scaleway (FR) | París, Ámsterdam, Varsovia | DB-GP-XS (4 vCPU/16 GB) 0,1906 EUR/h ≈ 139 EUR/mes; copias 0,03 EUR/GB-mes [BÚSQUEDA, página oficial 403] | no verificado | pgvector en Postgres gestionado: **no confirmado** (solo en serverless SQL) |
| Clever Cloud (FR) | UE sobre OVH/Scaleway/Cloud Temple (SecNumCloud) [ABIERTA https://www.clever.cloud/pricing/] | Postgres gestionado, copia diaria; precio por calculadora (no leído) | — | pendiente |

## 2. Postgres gestionado con pgvector en la UE (20-40 GB, 4 vCPU/16 GB)
| Opción | Región UE | Precio orientativo | Fuente |
|---|---|---|---|
| Supabase | región UE (no verificada en esta consulta) | Pro 25 USD + XL (4 vCPU dedicadas/16 GB) 210 USD − 10 USD de crédito; disco 8 GB incl., luego 0,125 USD/GB; PITR 100 USD/mes por 7 días; Team desde 599 USD (SOC2+ISO 27001, SSO panel) ⇒ ≈ 225-335 USD/mes con PITR | [ABIERTA https://supabase.com/pricing] |
| Neon | AWS Frankfurt (aws-eu-central-1) [BÚSQUEDA https://neon.com/docs/introduction/regions]; es de Databricks (EE. UU.) | 0,106 USD/CU-h (hasta 16 CU), 0,35 USD/GB-mes; 4 CU 24x7 ≈ 310 USD + 14 USD almacenamiento | [ABIERTA https://neon.com/pricing]; ISO 27001/27701, SOC 2, HIPAA en Scale |
| AWS RDS PostgreSQL (eu-south-2 Madrid) | Madrid | db.m7g.xlarge (4 vCPU/16 GB): ~246 USD/mes en us-east-1 [TERCERO bytebase]; **precio Madrid no obtenido**; Multi-AZ ≈ ×2; pgvector 0.8.0 en PG 15.9+/16.5+/17.1+ [BÚSQUEDA aws.amazon.com whats-new 2024/11]; M7g disponible en Madrid desde feb 2024 | página oficial indexada pero tabla dinámica sin precios https://aws.amazon.com/rds/postgresql/pricing/ |
| Azure PostgreSQL Flexible (Spain Central) | Madrid | D4ds_v5 (4 vCPU/16 GB) ≈ 0,424 USD/h ≈ 310 USD/mes; HA ≈ ×2 [TERCERO bytebase/sparecores]; pgvector requiere allow-list [ABIERTA https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-allow-extensions] | |
| Scaleway / OVH | ver tabla 1 | ≈ 139 EUR / ≈ 640 USD (OVH 2 nodos) | ver arriba |

Búsqueda de texto completo (~600.000 trozos): `tsvector` + GIN va en cualquiera de ellos; no hace falta servicio aparte.

## 3. Modelos de lenguaje con proceso en la UE
**Hallazgo clave: la API directa de Anthropic NO ofrece inferencia en la UE.** `inference_geo` solo admite `"us"` y `"global"`; la residencia en reposo
(workspace geo) solo `"us"` [ABIERTA https://platform.claude.com/docs/en/manage-claude/data-residency, sección «Current limitations»]. Para procesar
Claude en la UE hay que ir por un tercero:

| Proveedor | ¿Proceso UE garantizado? | Entrena con tus datos | Retención | DPA |
|---|---|---|---|---|
| Claude en AWS Bedrock, perfil de inferencia geográfico `eu.` | Sí: «las solicitudes se mantienen en las regiones de la geografía de origen»; eu-south-2 (Madrid) aparece como destino del perfil EU de Sonnet 4.5; **no confirmado que Madrid sea región de origen** y el listado cambia por modelo [BÚSQUEDA + ABIERTA https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html]. Los perfiles `global.` NO sirven. | No: los proveedores de modelos no acceden a logs ni prompts (cuenta de despliegue de Bedrock) [ABIERTA https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html] | Bedrock no almacena prompts por defecto (leer la página antes de afirmarlo en contrato) | DPA de AWS |
| Claude en Vertex AI (Google) | Endpoint multi-región `eu` (vista previa en el anuncio; modelos soportados cambian) [BÚSQUEDA https://cloud.google.com/blog/products/ai-machine-learning/multi-region-endpoints-for-claude-available-on-vertex-ai]. El endpoint `global` no garantiza residencia. | por confirmar | por confirmar | DPA de Google Cloud |
| API Anthropic directa | No UE (ver arriba) | No, salvo consentimiento [BÚSQUEDA https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data] | borrado en ≤30 días; ZDR bajo petición; algunos modelos nuevos exigen 30 días aun con ZDR [ABIERTA https://platform.claude.com/docs/en/manage-claude/api-and-data-retention] | sí (términos comerciales) |
| OpenAI API | Proyecto con región Europa: proceso en la región, retención cero, **solo proyectos nuevos y clientes elegibles** [ABIERTA https://openai.com/index/introducing-data-residency-in-europe/] | No por defecto en API de empresa | abuso: hasta 30 días salvo ZDR/MAM [ABIERTA https://developers.openai.com/api/docs/guides/your-data] | DPA https://openai.com/policies/data-processing-addendum/ ; SOC 2 T2, CSA STAR |
| Mistral (FR) | Endpoint `api.eu.mistral.ai`; datos alojados en la UE por defecto [BÚSQUEDA https://docs.mistral.ai/inference/regional-inference]; metadatos operativos pueden salir de la UE | No entrena con la API (no verificado literal en DPA) | monitorización de abuso (≈30 días, tercero); ZDR a discreción de Mistral | https://legal.mistral.ai/terms/data-processing-addendum ; SOC 2 T2, ISO 27001/27701 [BÚSQUEDA help.mistral.ai]; HDS no confirmado |

Precio Mistral Large citado: 0,5 USD/M entrada, 1,5 USD/M salida; recargo regional ~10 % no confirmado oficialmente [BÚSQUEDA]. Precios de Claude en Bedrock UE: **no obtenidos**.

## 4. Certificaciones
- AWS: ENS Alto (cubre región Spain; 174 servicios, auditor BDO; certificado en AWS Artifact) [BÚSQUEDA https://aws.amazon.com/compliance/esquema-nacional-de-seguridad/]. Además acreditación Difusión Limitada/OTAN Restringido en Madrid. La lista de servicios en alcance (¿RDS, Bedrock?) debe comprobarse en el certificado.
- Vercel: SOC 2 T2, ISO 27001:2022, DPF [ABIERTA]. Supabase: SOC 2 + ISO 27001 en plan Team [ABIERTA]. Neon: ISO 27001/27701, SOC 2 [ABIERTA]. Mistral: SOC 2 T2, ISO 27001/27701 [BÚSQUEDA]. OpenAI: SOC 2 T2 [ABIERTA].
- Azure Spain Central, C5 (Alemania), HDS (Francia), SecNumCloud: **no verificados** en esta consulta.

## 5. Identidad y complementos
- Entra ID / Google Workspace como IdP del cliente: SAML/OIDC estándar (no se abrió doc oficial; construir con una librería OIDC y SAML o un broker; Vercel cobra 300 USD/mes por SAML solo en su propio panel, irrelevante para el SSO de tus clientes).
- Complemento de Word en AppSource: validación vía Partner Center; errores frecuentes: cargos no declarados, primer uso poco claro, faltan enlaces de alta/entrada/salida; SSO de Office Add-ins GA desde 2020 [BÚSQUEDA https://devblogs.microsoft.com/microsoft365dev/top-5-appsource-validation-errors-for-office-add-ins-submissions/]. Microsoft 365 App Compliance: tres niveles (verificación de editor con cuenta Cloud Partner Program verificada, atestación de editor, Certificación M365 completa), renovación anual [BÚSQUEDA https://learn.microsoft.com/en-us/microsoft-365-app-certification/docs/certification-submission-guide]. Que sea obligatoria para un complemento de Word no se pudo confirmar.
- Google Workspace Marketplace: pantalla de consentimiento externa, verificación OAuth (24-72 h típicas, vídeo de demostración), alcances restringidos (Gmail/Drive) exigen evaluación de seguridad CASA anual por tercero, 500-4.500 USD, 2-6 semanas; SOC 2 / ISO 27001 reducen la carga (CASA Accelerator) [BÚSQUEDA https://support.google.com/cloud/answer/13465431 y https://developers.google.com/workspace/marketplace/configure-oauth-consent-screen]. Cuantías de terceros, no oficiales.

## 6. Pagos
- Stripe (ES): tarjetas EEE estándar 1,5 % + 0,25 EUR; Stripe Tax básico 0,5 % por transacción (Complete desde 80 EUR/mes, contrato anual); Invoicing 0,4 % por factura pagada [ABIERTA https://stripe.com/en-es/pricing].
- Verifactu: obligatorio desde 1-ene-2027 para sujetos al IS y 1-jul-2027 para el resto (RDL 15/2025); los fabricantes de software mantienen sus obligaciones [BÚSQUEDA https://www.garrigues.com/es_ES/noticia/retrasa-entrada-vigor-verifactu]. Stripe publica una guía («How to get ready for VERI*FACTU with Stripe») pero **no se halló un anuncio de producto que cumpla Verifactu**; no afirmar compatibilidad. Si tu SaaS emite facturas, eres productor de SIF: valorar un emisor de facturas español certificado (Holded, Billin, Quipu, Factorial; no verificados) o integrar la API de AEAT.
- Alternativas ES/UE: Redsys, Mollie, Adyen, GoCardless (no consultadas).

## 7. Copias, monitorización, secretos (UE)
- Copias: RDS/Azure/Scaleway incluyen copias automáticas (OVH Business 14 días [BÚSQUEDA]; Scaleway 0,03 EUR/GB-mes [BÚSQUEDA]); Supabase PITR 100 USD/mes [ABIERTA]. Añadir copia lógica cifrada a un segundo proveedor UE (Hetzner/Scaleway Object Storage; precios no consultados).
- Secretos: AWS Secrets Manager 0,40 USD/secreto/mes + 0,05 USD/10.000 llamadas [BÚSQUEDA https://aws.amazon.com/secrets-manager/pricing/]; Hetzner/OVH sin servicio equivalente verificado.
- Monitorización: Sentry región UE (Frankfurt), mismo precio, algunos metadatos en EE. UU. y sin entidad UE contratante [BÚSQUEDA https://docs.sentry.io/organization/data-storage-location/]; Grafana Cloud regiones eu-central-1/eu-west-1/eu-west-3, precio no obtenido [BÚSQUEDA]; CloudWatch dentro de AWS.

## Recomendación (estimaciones, no presupuestos)
**Principio:** como los documentos son confidenciales y Anthropic directo no ofrece UE, el camino verificable es AWS Madrid (eu-south-2): ENS Alto + Bedrock con perfil `eu.`. Hay que confirmar con `aws bedrock get-inference-profile` que Madrid sirve de origen para el modelo elegido.

**Piloto (10 despachos):** web en Vercel Pro (fra1/cdg1) o en AWS App Runner/ECS si se quiere un solo proveedor; RDS PostgreSQL db.m7g.xlarge Madrid single-AZ + copias; Bedrock UE; Secrets Manager; Sentry UE; Stripe.
Coste mensual estimado (sin LLM): Vercel Pro 2 asientos ≈ 40 USD; RDS ≈ 250-320 USD (precio de us-east-1 de 246 USD + recargo regional, **estimado, no verificado**); almacenamiento 40 GB ≈ 5-10 USD; Secrets ≈ 5 USD; Sentry ≈ 26+ USD (no verificado) ⇒ ≈ 350-450 USD/mes. Fuentes: https://vercel.com/pricing, bytebase db.m7g.xlarge, https://aws.amazon.com/secrets-manager/pricing/. Alternativa barata: Scaleway DB-GP-XS ≈ 139 EUR/mes (sin pgvector confirmado).
LLM: variable; con Mistral Large UE ≈ 0,55/1,65 USD por M tokens (no confirmado); Claude en Bedrock: precio no consultado.

**500 despachos:** RDS Multi-AZ (r7g/m7g 4-8 vCPU) + réplica de lectura, Vercel Enterprise (precio a medida) o ECS/Fargate; Bedrock UE con cuotas elevadas; WAF; SSO propio (SAML/OIDC); Stripe Tax + emisor Verifactu. Coste estimado de infraestructura (sin LLM) ≈ 1.500-4.000 USD/mes (extrapolación: RDS Multi-AZ ≈ 2× el precio single-AZ, más réplica; Vercel Enterprise y soporte «a medida»); **el coste dominante será el LLM**, que depende del uso y no se pudo estimar sin precios de Bedrock.

**Pendiente de verificar antes de decidir:** precio RDS en eu-south-2; modelo Claude en perfil `eu.` con origen Madrid; precios oficiales Claude en Bedrock; ENS cubre RDS/Bedrock; política de Bedrock sobre almacenamiento de prompts; Scaleway (403); Netlify/Cloudflare/Hetzner/OVH/Clever; requisitos actuales de M365 App Compliance para complementos de Word.
