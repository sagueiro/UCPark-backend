package com.vp.ucpark.data.repository

// Taruh di: app/src/main/java/com/vp/ucpark/data/repository/SlotsToArea.kt
//
// Mengubah List<ParkingSlot> dari backend (/api/slots) menjadi ParkingArea
// supaya Beranda & Area menampilkan angka LIVE (55 kosong, 229 terisi, per sektor, dst.)
// tanpa mengubah layout UI.

import com.vp.ucpark.data.ParkingArea
import com.vp.ucpark.data.Sector
import com.vp.ucpark.data.ParkingSlot as UiSlot
import com.vp.ucpark.model.ParkingSlot as ApiSlot

private data class SectorDef(val id: String, val name: String, val letters: String)

private val sectorDefs = listOf(
    SectorDef("utara", "Utara", "ABCDEFGH"),
    SectorDef("samping", "Samping lapangan", "IJKLM"),
    SectorDef("depan", "Depan Lapangan", "NO")
)

fun List<ApiSlot>.toParkingArea(): ParkingArea {
    var nextId = 1
    val sectors = sectorDefs.map { def ->
        val slots = this
            .filter { it.code.isNotEmpty() && it.code[0] in def.letters }
            .map { UiSlot(id = nextId++, sectorId = def.id, code = it.code, occupied = it.isOccupied) }
        Sector(def.id, def.name, "${def.letters.first()}-${def.letters.last()}", slots)
    }
    return ParkingArea(
        id = "lapangan_basket",
        name = "UC Parkiran Lapangan Basket",
        shortName = "Lapangan Basket",
        badge = "LB",
        sectors = sectors,
        lastUpdated = System.currentTimeMillis()
    )
}
