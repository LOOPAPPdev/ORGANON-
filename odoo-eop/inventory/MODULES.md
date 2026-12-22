# Inventário de módulos — Odoo Community

> GERADO por `odoo-eop/scripts/inventory.py`. Não edite: rode `odoo-eop/scripts/inventory.sh`.

Total: **674** módulos. Camadas: localization 242 · bridge 177 · technical 130 · website 57 · test 40 · application 28.

Licenças: LGPL-3 674.

## Top 40 por reuso (quantos módulos dependem dele)

| Módulo | Título | Usado por | Modelos próprios |
|---|---|---:|---:|
| `account` | Invoicing | 159 | 39 |
| `account_edi_ubl_cii` | Import/Export electronic invoices with UBL/CII | 46 | 15 |
| `point_of_sale` | Point of Sale | 46 | 48 |
| `base` | Base | 44 | 115 |
| `base_vat` | VAT Number Validation | 43 | 0 |
| `mail` | Discuss | 43 | 45 |
| `web` | Web | 37 | 2 |
| `base_iban` | IBAN Bank Accounts | 25 | 0 |
| `payment` | Payment Engine | 24 | 4 |
| `sale` | Sales | 21 | 3 |
| `website` | Website | 20 | 33 |
| `base_setup` | Initial Setup Tools | 19 | 1 |
| `hr` | Employees | 18 | 10 |
| `l10n_syscohada` | OHADA - Accounting | 17 | 0 |
| `portal` | Customer Portal | 17 | 1 |
| `sms` | SMS gateway | 17 | 3 |
| `website_sale` | eCommerce | 16 | 10 |
| `crm` | CRM | 15 | 7 |
| `digest` | KPI Digests | 13 | 2 |
| `mass_mailing` | Email Marketing | 13 | 7 |
| `spreadsheet_dashboard` | Spreadsheet dashboard | 13 | 3 |
| `stock` | Inventory | 12 | 22 |
| `stock_account` | WMS Accounting | 12 | 1 |
| `l10n_fr_account` | France - Accounting | 10 | 0 |
| `mrp` | Manufacturing | 10 | 14 |
| `sale_stock` | Sales and Warehouse Management | 10 | 0 |
| `web_tour` | Tours | 10 | 2 |
| `calendar` | Calendar | 9 | 7 |
| `event` | Events Organization | 9 | 16 |
| `project` | Project | 9 | 11 |
| `resource` | Resource | 9 | 5 |
| `sale_management` | Sales | 9 | 2 |
| `account_debit_note` | Debit Notes | 8 | 0 |
| `hr_holidays` | Time Off | 8 | 6 |
| `html_editor` | HTML Editor | 8 | 17 |
| `l10n_din5008` | DIN 5008 | 8 | 0 |
| `l10n_gcc_invoice` | Gulf Cooperation Council - Invoice | 8 | 0 |
| `pos_self_order` | POS Self Order | 8 | 3 |
| `utm` | UTM Trackers | 8 | 7 |
| `certificate` | Certificate | 7 | 2 |

## Aplicações (application=True)

| Módulo | Título | Categoria | Depende de |
|---|---|---|---|
| `account` | Invoicing | Accounting/Accounting | base_setup, onboarding, product, analytic, portal, digest |
| `hr_attendance` | Attendances | Human Resources/Attendances | hr, barcodes, base_geolocalize |
| `hr` | Employees | Human Resources/Employees | base_setup, digest, phone_validation, resource_mail, web |
| `hr_skills` | Skills Management | Human Resources/Employees | hr |
| `hr_expense` | Expenses | Human Resources/Expenses | account, web_tour, hr |
| `fleet` | Fleet | Human Resources/Fleet | base, mail |
| `lunch` | Lunch | Human Resources/Lunch | mail |
| `hr_recruitment` | Recruitment | Human Resources/Recruitment | hr, calendar, utm, attachment_indexation, web_tour, digest |
| `hr_holidays` | Time Off | Human Resources/Time Off | hr, calendar, resource |
| `mass_mailing` | Email Marketing | Marketing/Email Marketing | contacts, mail, html_builder, utm, link_tracker, social_media |
| `mass_mailing_sms` | SMS Marketing | Marketing/Email Marketing | portal, mass_mailing, sms |
| `marketing_card` | Marketing Card | Marketing/Marketing Card | link_tracker, mass_mailing, website |
| `survey` | Surveys | Marketing/Surveys | auth_signup, http_routing, mail, web_tour, gamification |
| `calendar` | Calendar | Productivity/Calendar | base, mail |
| `data_recycle` | Data Recycle | Productivity/Data Cleaning | mail |
| `mail` | Discuss | Productivity/Discuss | base, base_setup, bus, web_tour, html_editor |
| `project_todo` | To-Do | Productivity/To-Do | project |
| `contacts` | Contacts | Sales/CRM | base, mail |
| `crm` | CRM | Sales/CRM | base_setup, sales_team, mail, calendar, resource, utm |
| `point_of_sale` | Point of Sale | Sales/Point of Sale | resource, stock_account, barcodes, html_editor, digest, phone_validation |
| `pos_restaurant` | Restaurant | Sales/Point of Sale | point_of_sale |
| `sale_management` | Sales | Sales/Sales | sale, digest |
| `project` | Project | Services/Project | analytic, base_setup, mail, portal, rating, resource |
| `repair` | Repairs | Supply Chain/Inventory | sale_stock, sale_management |
| `stock` | Inventory | Supply Chain/Inventory | product, barcodes_gs1_nomenclature, digest |
| `maintenance` | Maintenance | Supply Chain/Maintenance | mail |
| `mrp` | Manufacturing | Supply Chain/Manufacturing | product, stock, resource |
| `purchase` | Purchase | Supply Chain/Purchase | account |

## Todos os módulos por camada

<details><summary><b>localization</b> (242)</summary>

`l10n_account_edi_ubl_cii_tests`, `l10n_account_withholding_tax`, `l10n_account_withholding_tax_pos`, `l10n_ae`, `l10n_ae_pos`, `l10n_ae_ubl_pint`, `l10n_anz_ubl_pint`, `l10n_ar`, `l10n_ar_pos`, `l10n_ar_stock`, `l10n_ar_website_sale`, `l10n_ar_withholding`, `l10n_at`, `l10n_au`, `l10n_bd`, `l10n_be`, `l10n_be_pos_restaurant`, `l10n_be_pos_sale`, `l10n_bf`, `l10n_bg`, `l10n_bg_ledger`, `l10n_bh`, `l10n_bh_pos`, `l10n_bj`, `l10n_bo`, `l10n_br`, `l10n_br_sales`, `l10n_br_website_sale`, `l10n_ca`, `l10n_cd`, `l10n_cf`, `l10n_cg`, `l10n_ch`, `l10n_ch_pos`, `l10n_ci`, `l10n_cl`, `l10n_cm`, `l10n_cn`, `l10n_cn_city`, `l10n_co`, `l10n_co_pos`, `l10n_cr`, `l10n_cy`, `l10n_cz`, `l10n_de`, `l10n_din5008`, `l10n_din5008_expense`, `l10n_din5008_purchase`, `l10n_din5008_repair`, `l10n_din5008_sale`, `l10n_din5008_stock`, `l10n_dk`, `l10n_dk_fik`, `l10n_dk_nemhandel`, `l10n_dk_nemhandel_response`, `l10n_dk_oioubl`, `l10n_do`, `l10n_dz`, `l10n_ec`, `l10n_ec_sale`, `l10n_ec_stock`, `l10n_ee`, `l10n_eg`, `l10n_eg_edi_eta`, `l10n_es`, `l10n_es_edi_facturae`, `l10n_es_edi_sii`, `l10n_es_edi_tbai`, `l10n_es_edi_tbai_pos`, `l10n_es_edi_verifactu`, `l10n_es_edi_verifactu_pos`, `l10n_es_pos`, `l10n_es_stock`, `l10n_es_stock_batch`, `l10n_et`, `l10n_eu_oss`, `l10n_fi`, `l10n_fi_sale`, `l10n_fr`, `l10n_fr_account`, `l10n_fr_facturx_chorus_pro`, `l10n_fr_hr_holidays`, `l10n_fr_hr_work_entry_holidays`, `l10n_fr_pdp`, `l10n_fr_pdp_penalty_rate`, `l10n_fr_pdp_pos`, `l10n_fr_pos_cert`, `l10n_ga`, `l10n_gcc_invoice`, `l10n_gcc_invoice_stock_account`, `l10n_gcc_pos`, `l10n_ge`, `l10n_gf`, `l10n_gn`, `l10n_gp`, `l10n_gq`, `l10n_gr`, `l10n_gr_edi`, `l10n_gr_edi_e_invoo`, `l10n_gr_edi_e_invoo_bridge`, `l10n_gt`, `l10n_gw`, `l10n_hk`, `l10n_hn`, `l10n_hr`, `l10n_hr_edi`, `l10n_hr_kuna`, `l10n_hu`, `l10n_hu_edi`, `l10n_hu_edi_receive`, `l10n_id`, `l10n_id_efaktur_coretax`, `l10n_id_pajakio`, `l10n_id_pos`, `l10n_ie`, `l10n_il`, `l10n_in`, `l10n_in_edi`, `l10n_in_ewaybill`, `l10n_in_ewaybill_irn`, `l10n_in_ewaybill_stock`, `l10n_in_hr_holidays`, `l10n_in_pos`, `l10n_in_purchase_stock`, `l10n_in_sale`, `l10n_in_sale_stock`, `l10n_in_stock`, `l10n_iq`, `l10n_it`, `l10n_it_edi`, `l10n_it_edi_doi`, `l10n_it_edi_sale`, `l10n_it_stock_ddt`, `l10n_jo`, `l10n_jo_edi`, `l10n_jo_edi_pos`, `l10n_jp`, `l10n_jp_ubl_pint`, `l10n_ke`, `l10n_ke_edi_tremol`, `l10n_kh`, `l10n_km`, `l10n_kr`, `l10n_kw`, `l10n_kz`, `l10n_latam_base`, `l10n_latam_check`, `l10n_latam_invoice_document`, `l10n_lb_account`, `l10n_lk`, `l10n_lk_invoice`, `l10n_lt`, `l10n_lu`, `l10n_lv`, `l10n_ma`, `l10n_mc`, `l10n_ml`, `l10n_mn`, `l10n_mq`, `l10n_mr`, `l10n_mt`, `l10n_mt_pos`, `l10n_mu_account`, `l10n_mx`, `l10n_my`, `l10n_my_edi`, `l10n_my_edi_pos`, `l10n_my_ubl_pint`, `l10n_mz`, `l10n_ne`, `l10n_ng`, `l10n_nl`, `l10n_no`, `l10n_nz`, `l10n_om`, `l10n_pa`, `l10n_pe`, `l10n_pe_pos`, `l10n_ph`, `l10n_pk`, `l10n_pl`, `l10n_pl_bank_verification`, `l10n_pl_edi`, `l10n_pl_edi_batch`, `l10n_pl_edi_jst`, `l10n_pl_edi_offline`, `l10n_pt`, `l10n_qa`, `l10n_re`, `l10n_ro`, `l10n_ro_cpv_code`, `l10n_ro_edi`, `l10n_ro_edi_stock`, `l10n_ro_edi_stock_batch`, `l10n_rs`, `l10n_rs_edi`, `l10n_rw`, `l10n_sa`, `l10n_sa_edi`, `l10n_sa_edi_pos`, `l10n_sa_pos`, `l10n_sa_withholding_tax`, `l10n_se`, `l10n_sg`, `l10n_sg_ubl_pint`, `l10n_si`, `l10n_sk`, `l10n_sk_peppol`, `l10n_sn`, `l10n_syscohada`, `l10n_td`, `l10n_test_pos_qr_payment`, `l10n_tg`, `l10n_th`, `l10n_tn`, `l10n_tr`, `l10n_tr_gib_invoice_scenarios`, `l10n_tr_nilvera`, `l10n_tr_nilvera_base_vat`, `l10n_tr_nilvera_edispatch`, `l10n_tr_nilvera_einvoice`, `l10n_tr_nilvera_einvoice_extended`, `l10n_tw`, `l10n_tw_edi_ecpay`, `l10n_tw_edi_ecpay_pos`, `l10n_tw_edi_ecpay_website_sale`, `l10n_tz_account`, `l10n_ua`, `l10n_ug`, `l10n_uk`, `l10n_us`, `l10n_us_account`, `l10n_uy`, `l10n_uy_pos`, `l10n_uz`, `l10n_ve`, `l10n_vn`, `l10n_vn_edi_viettel`, `l10n_vn_edi_viettel_pos`, `l10n_yt`, `l10n_za`, `l10n_zm_account`

</details>

<details><summary><b>bridge</b> (177)</summary>

`account_add_gln`, `account_edi_ubl_cii`, `account_fleet`, `account_payment`, `account_peppol`, `account_peppol_response`, `account_qr_code_sepa`, `api_doc`, `auth_passkey`, `auth_passkey_portal`, `auth_password_policy_portal`, `auth_password_policy_signup`, `auth_signup`, `auth_totp`, `auth_totp_mail`, `auth_totp_portal`, `base`, `base_import`, `base_import_module`, `base_install_request`, `base_setup`, `bus`, `calendar_sms`, `crm_iap_enrich`, `crm_iap_mine`, `crm_livechat`, `crm_mail_plugin`, `crm_sms`, `delivery_stock_picking_batch`, `event_booth_sale`, `event_crm`, `event_crm_sale`, `event_product`, `event_sale`, `event_sms`, `gamification_sale_crm`, `google_gmail`, `hr_calendar`, `hr_fleet`, `hr_gamification`, `hr_holidays_attendance`, `hr_holidays_homeworking`, `hr_homeworking`, `hr_homeworking_calendar`, `hr_livechat`, `hr_maintenance`, `hr_org_chart`, `hr_recruitment_skills`, `hr_recruitment_sms`, `hr_skills_event`, `hr_skills_slides`, `hr_skills_survey`, `hr_timesheet_attendance`, `hr_work_entry_holidays`, `html_editor`, `iap`, `iap_crm`, `iap_mail`, `mail_bot`, `mail_bot_hr`, `mass_mailing_crm`, `mass_mailing_crm_sms`, `mass_mailing_event`, `mass_mailing_event_sms`, `mass_mailing_event_track`, `mass_mailing_event_track_sms`, `mass_mailing_sale`, `mass_mailing_sale_sms`, `mass_mailing_slides`, `mass_mailing_themes`, `microsoft_outlook`, `mrp_account`, `mrp_landed_costs`, `mrp_product_expiry`, `mrp_repair`, `mrp_subcontracting_account`, `mrp_subcontracting_dropshipping`, `mrp_subcontracting_landed_costs`, `mrp_subcontracting_purchase`, `mrp_subcontracting_repair`, `partner_autocomplete`, `phone_validation`, `portal_rating`, `pos_account_tax_python`, `pos_event`, `pos_event_sale`, `pos_hr`, `pos_hr_restaurant`, `pos_loyalty`, `pos_mrp`, `pos_online_payment`, `pos_online_payment_self_order`, `pos_repair`, `pos_restaurant_adyen`, `pos_restaurant_loyalty`, `pos_restaurant_stripe`, `pos_sale`, `pos_sale_loyalty`, `pos_sale_margin`, `pos_self_order`, `pos_self_order_adyen`, `pos_self_order_pine_labs`, `pos_self_order_qfpay`, `pos_self_order_razorpay`, `pos_self_order_sale`, `pos_self_order_stripe`, `pos_self_order_viva_com`, `privacy_lookup`, `project_account`, `project_hr_expense`, `project_hr_skills`, `project_mail_plugin`, `project_mrp`, `project_mrp_account`, `project_mrp_sale`, `project_mrp_stock_landed_costs`, `project_purchase`, `project_purchase_stock`, `project_sale_expense`, `project_sms`, `project_stock`, `project_stock_account`, `project_stock_landed_costs`, `project_timesheet_holidays`, `purchase_edi_ubl_bis3`, `purchase_mrp`, `purchase_repair`, `purchase_requisition_sale`, `purchase_requisition_stock`, `purchase_stock`, `resource_mail`, `rpc`, `sale_crm`, `sale_edi_ubl`, `sale_expense`, `sale_expense_margin`, `sale_gelato_stock`, `sale_loyalty`, `sale_loyalty_delivery`, `sale_mrp`, `sale_pdf_quote_builder`, `sale_project`, `sale_project_stock`, `sale_project_stock_account`, `sale_purchase`, `sale_purchase_project`, `sale_purchase_stock`, `sale_sms`, `sale_stock`, `sale_stock_margin`, `sale_stock_product_expiry`, `sale_timesheet`, `sale_timesheet_margin`, `sms`, `snailmail`, `snailmail_account`, `spreadsheet_account`, `spreadsheet_dashboard_account`, `spreadsheet_dashboard_event_sale`, `spreadsheet_dashboard_hr_expense`, `spreadsheet_dashboard_hr_timesheet`, `spreadsheet_dashboard_im_livechat`, `spreadsheet_dashboard_pos_hr`, `spreadsheet_dashboard_pos_restaurant`, `spreadsheet_dashboard_sale`, `spreadsheet_dashboard_sale_timesheet`, `spreadsheet_dashboard_stock_account`, `spreadsheet_dashboard_website_sale`, `spreadsheet_dashboard_website_sale_slides`, `stock_account`, `stock_delivery`, `stock_maintenance`, `stock_sms`, `survey_crm`, `web`, `web_tour`, `web_unsplash`

</details>

<details><summary><b>technical</b> (130)</summary>

`account_check_printing`, `account_debit_note`, `account_edi`, `account_edi_proxy_client`, `account_payment_interco`, `account_peppol_advanced_fields`, `account_qr_code_emv`, `account_tax_python`, `account_test`, `account_update_tax_tags`, `analytic`, `attachment_indexation`, `auth_ldap`, `auth_oauth`, `auth_password_policy`, `auth_timeout`, `barcodes`, `barcodes_gs1_nomenclature`, `base_address_extended`, `base_automation`, `base_geolocalize`, `base_iban`, `base_sparse_field`, `base_vat`, `board`, `certificate`, `cloud_storage`, `cloud_storage_azure`, `cloud_storage_google`, `cloud_storage_migration`, `delivery`, `delivery_mondialrelay`, `digest`, `event`, `event_booth`, `gamification`, `google_account`, `google_address_autocomplete`, `google_calendar`, `google_recaptcha`, `hr_hourly_cost`, `hr_presence`, `hr_recruitment_survey`, `hr_timesheet`, `hr_work_entry`, `html_builder`, `http_routing`, `iot_base`, `iot_box_image`, `iot_drivers`, `link_tracker`, `loyalty`, `mail_group`, `mail_plugin`, `microsoft_account`, `microsoft_calendar`, `mrp_subcontracting`, `onboarding`, `partnership`, `payment`, `payment_adyen`, `payment_aps`, `payment_asiapay`, `payment_authorize`, `payment_buckaroo`, `payment_custom`, `payment_demo`, `payment_dpo`, `payment_ecpay`, `payment_flutterwave`, `payment_iyzico`, `payment_mercado_pago`, `payment_mollie`, `payment_nuvei`, `payment_paymob`, `payment_paypal`, `payment_payu`, `payment_razorpay`, `payment_redsys`, `payment_stripe`, `payment_toss_payments`, `payment_worldline`, `payment_xendit`, `portal`, `pos_adyen`, `pos_cashdro`, `pos_cashmatic`, `pos_discount`, `pos_dpopay`, `pos_edi_ubl`, `pos_glory_cash`, `pos_imin`, `pos_mercado_pago`, `pos_mollie`, `pos_pine_labs`, `pos_qfpay`, `pos_razorpay`, `pos_safaricom`, `pos_sms`, `pos_stripe`, `pos_viva_com`, `pos_worldline`, `product`, `product_email_template`, `product_expiry`, `product_margin`, `product_matrix`, `purchase_product_matrix`, `purchase_requisition`, `rating`, `resource`, `sale`, `sale_gelato`, `sale_margin`, `sale_mrp_margin`, `sale_product_matrix`, `sale_service`, `sales_team`, `sms_twilio`, `social_media`, `spreadsheet`, `spreadsheet_dashboard`, `stock_dropshipping`, `stock_fleet`, `stock_landed_costs`, `stock_picking_batch`, `transifex`, `uom`, `utm`, `web_hierarchy`

</details>

<details><summary><b>website</b> (57)</summary>

`im_livechat`, `theme_default`, `website`, `website_blog`, `website_cf_turnstile`, `website_crm`, `website_crm_iap_reveal`, `website_crm_livechat`, `website_crm_partner_assign`, `website_crm_sms`, `website_customer`, `website_event`, `website_event_booth`, `website_event_booth_exhibitor`, `website_event_booth_sale`, `website_event_booth_sale_exhibitor`, `website_event_crm`, `website_event_exhibitor`, `website_event_sale`, `website_event_track`, `website_event_track_live`, `website_event_track_live_quiz`, `website_event_track_quiz`, `website_forum`, `website_google_map`, `website_hr_recruitment`, `website_hr_recruitment_livechat`, `website_links`, `website_livechat`, `website_mail`, `website_mail_group`, `website_mass_mailing`, `website_mass_mailing_sms`, `website_partner`, `website_payment`, `website_profile`, `website_project`, `website_sale`, `website_sale_autocomplete`, `website_sale_collect`, `website_sale_collect_wishlist`, `website_sale_comparison`, `website_sale_comparison_wishlist`, `website_sale_gelato`, `website_sale_loyalty`, `website_sale_mass_mailing`, `website_sale_mondialrelay`, `website_sale_mrp`, `website_sale_slides`, `website_sale_stock`, `website_sale_stock_wishlist`, `website_sale_wishlist`, `website_slides`, `website_slides_forum`, `website_slides_survey`, `website_sms`, `website_timesheet`

</details>

<details><summary><b>test</b> (40)</summary>

`test_access_rights`, `test_action_bindings`, `test_assetsbundle`, `test_auth_custom`, `test_base_automation`, `test_convert`, `test_converter`, `test_crm_full`, `test_data_module`, `test_data_module_install`, `test_discuss_full`, `test_event_full`, `test_html_field_history`, `test_http`, `test_import_export`, `test_inherit`, `test_inherit_depends`, `test_inherits`, `test_inherits_depends`, `test_lint`, `test_mail`, `test_mail_full`, `test_mail_sms`, `test_main_flows`, `test_mass_mailing`, `test_mimetypes`, `test_orm`, `test_read_group`, `test_resource`, `test_rpc`, `test_sale_product_configurators`, `test_sale_purchase_edi_ubl`, `test_search_panel`, `test_spreadsheet`, `test_testing_utilities`, `test_translation_import`, `test_uninstall`, `test_website`, `test_website_modules`, `test_website_slides_full`

</details>

<details><summary><b>application</b> (28)</summary>

`account`, `calendar`, `contacts`, `crm`, `data_recycle`, `fleet`, `hr`, `hr_attendance`, `hr_expense`, `hr_holidays`, `hr_recruitment`, `hr_skills`, `lunch`, `mail`, `maintenance`, `marketing_card`, `mass_mailing`, `mass_mailing_sms`, `mrp`, `point_of_sale`, `pos_restaurant`, `project`, `project_todo`, `purchase`, `repair`, `sale_management`, `stock`, `survey`

</details>
