# 1. Das virtuelle Netzwerk (VCN)
resource "oci_core_vcn" "mein_vcn" {
  compartment_id = var.compartment_id
  cidr_block     = "10.0.0.0/16"
  display_name   = "german_helper_vcn"
  dns_label      = "germanhelper"
}

# 2. Das Internet Gateway (für den Internetzugang)
resource "oci_core_internet_gateway" "mein_igw" {
  compartment_id = var.compartment_id
  vcn_id         = oci_core_vcn.mein_vcn.id
  display_name   = "german_helper_igw"
  enabled        = true
}

# 3. Die Routing-Tabelle (leitet Traffic ins Internet weiter)
resource "oci_core_default_route_table" "mein_rt" {
  manage_default_resource_id = oci_core_vcn.mein_vcn.default_route_table_id
  display_name               = "german_helper_rt"

  route_rules {
    destination       = "0.0.0.0/0"
    network_entity_id = oci_core_internet_gateway.mein_igw.id
  }
}

# 4. Das öffentliche Subnetz (hier kommt später der Server rein)
resource "oci_core_subnet" "mein_subnet" {
  compartment_id = var.compartment_id
  vcn_id         = oci_core_vcn.mein_vcn.id
  cidr_block     = "10.0.1.0/24"
  display_name   = "german_helper_subnet"
  route_table_id = oci_core_default_route_table.mein_rt.id
  dns_label      = "sub"
}
