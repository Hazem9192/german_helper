# Holt automatisch die erste Availability Domain deiner Region
data "oci_identity_availability_domains" "ads" {
  compartment_id = var.compartment_id
}

# 1. Wir holen uns automatisch das passende Ubuntu-Image aus der Oracle Cloud
data "oci_core_images" "ubuntu_image" {
  compartment_id           = var.compartment_id
  operating_system         = "Canonical Ubuntu"
  operating_system_version = "22.04"
  shape                    = "VM.Standard.E2.1.Micro"

  filter {
    name   = "display_name"
    values = ["^Canonical-Ubuntu-22.04-([.0-9-]+)-([0-9.-]+)$"]
    regex  = true
  }
}

# 2. Die virtuelle Maschine (Compute Instance)
resource "oci_core_instance" "mein_server" {
  compartment_id      = var.compartment_id
  availability_domain = data.oci_identity_availability_domains.ads.availability_domains[0].name
  display_name        = "german_helper_vm"
  shape               = "VM.Standard.E2.1.Micro" # Kostenlos-freundlicher Shape in OCI

  # Netzwerkanbindung an unser vorheriges Subnetz
  create_vnic_details {
    subnet_id        = oci_core_subnet.mein_subnet.id
    assign_public_ip = true # Damit der Server eine öffentliche IP fürs Internet bekommt
  }

  # Betriebssystem-Image zuweisen
  source_details {
    source_type = "image"
    source_id   = data.oci_core_images.ubuntu_image.images[0].id
  }

  # Dein SSH-Key für den Login (füg hier deinen öffentlichen SSH-Key ein!)
  metadata = {
    ssh_authorized_keys = "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQDsgrbBz9kzdaU0rHGSV6SsgjxfUPYZP4eT4HO8jyy2yeGzsnbzVWSuLWhhqLoazFCHa79o5kkb94RUZpTBURpsmtYZ/U5LhumwSoQEVGcx8/ND1tv10eW7eX18iPHABqY7H54IkyDTFO9+fl6mYBMQW4yiwUGt1kMxTuqCHycunyoWE0vDEAOHIE2FP3X9UlS4rJFNj4KMgYXrlCBAzkcyNLph0ccijk+mnczaj6u+5q4gTMN7rGhWmA87/8vX9lCBI9YwpBhNbbvMSNKVFoADNLZqO1WUpCp84+Edxuv9kocxQewoyaPTXScElB6rVkxjvPqkPchoSzvNUswrTHAVkb3EWC1nj4/MVkA75KspdVC3RKuBJn+ruTZ8HCLI+VoRCOSpruNQ947tQQhOaYdDmhVOCIo3fRv2Mn9v1m/owqihJNvpKbI73rxy/VNcnJ/rEs/IHtXYkWK9gkQ609nxeqpA6nZoLoPa/UPgm4MDJtCI1KbLDiUe4OstIYTQlOM/d6lEyYGezed5+FKVJrpTJahnhMRICAiTYSJAz5Rj4BOm4A7iXOLLSLcdTpvobvPyYaW77J+vuwJHlmLQ5h11b42D7W/osVGnNNIRamsPeNvcbzNOjBOwBiNgRHpbscJfA2zeJTvK3PfwRSkDAmKiREUtMyKq0+GmkjIIV1Z95w== hazem@hazem-VirtualBox"
  }
}
